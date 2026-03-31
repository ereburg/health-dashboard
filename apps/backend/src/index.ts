import { createServer } from "node:http";
import { WebSocketServer, WebSocket, RawData } from "ws";
import { metricsApp, addMetric, generateMetric } from "./routes/app.js";

const PORT = Number.parseInt(process.env.PORT || "3001");

const httpServer = createServer(async (req, res) => {
  const url = req.url || "/";

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (url.startsWith("/api/") || url === "/openapi.json" || url.startsWith("/swagger")) {
    const fakeReq = new Request(`http://localhost:${PORT}${url}`, {
      method: req.method,
      headers: new Headers(req.headers as Record<string, string>),
    });
    
    const response = await metricsApp.fetch(fakeReq);
    
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    
    const body = await response.text();
    res.end(body);
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

const wss = new WebSocketServer({ server: httpServer });

interface Client {
  ws: WebSocket;
  id: string;
  lastPing: number;
  subscribed: Set<string>;
}

const clients = new Map<string, Client>();
let clientIdCounter = 0;

function generateClientId(): string {
  return `client_${++clientIdCounter}_${Date.now()}`;
}

const HEARTBEAT_INTERVAL = 30000;
const PING_TIMEOUT = 10000;
const MAX_MESSAGE_SIZE = 64 * 1024;

wss.on("connection", (ws: WebSocket) => {
  const clientId = generateClientId();
  const client: Client = {
    ws,
    id: clientId,
    lastPing: Date.now(),
    subscribed: new Set(["metrics"]),
  };
  clients.set(clientId, client);

  ws.on("pong", () => {
    const c = clients.get(clientId);
    if (c) c.lastPing = Date.now();
  });

  ws.on("message", (data: RawData, isBinary: boolean) => {
    if (isBinary || data.length > MAX_MESSAGE_SIZE) {
      ws.close(4004, "Invalid message format");
      return;
    }

    try {
      const message = JSON.parse(data.toString());
      handleClientMessage(client, message);
    } catch {
      ws.close(4001, "Invalid JSON");
    }
  });

  ws.on("close", () => {
    clients.delete(clientId);
  });

  ws.on("error", (err: Error) => {
    console.error(`Client ${clientId} error:`, err.message);
    clients.delete(clientId);
  });

  ws.send(JSON.stringify({ type: "welcome", clientId, timestamp: Date.now() }));
});

function handleClientMessage(client: Client, message: unknown) {
  if (!message || typeof message !== "object") return;

  const msg = message as Record<string, unknown>;

  switch (msg.type) {
    case "ping":
      client.ws.send(JSON.stringify({ type: "pong", timestamp: Date.now() }));
      break;
    case "subscribe":
      if (Array.isArray(msg.channels)) {
        msg.channels.forEach((ch) => {
          if (typeof ch === "string") client.subscribed.add(ch);
        });
      }
      break;
    case "unsubscribe":
      if (Array.isArray(msg.channels)) {
        msg.channels.forEach((ch) => {
          if (typeof ch === "string") client.subscribed.delete(ch);
        });
      }
      break;
  }
}

function broadcast(message: unknown, channel = "metrics") {
  const payload = JSON.stringify(message);

  for (const [, client] of clients) {
    if (client.subscribed.has(channel) && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(payload);
    }
  }
}

setInterval(() => {
  const now = Date.now();
  for (const [id, client] of clients) {
    if (now - client.lastPing > PING_TIMEOUT) {
      client.ws.close(4002, "Ping timeout");
      clients.delete(id);
    } else if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.ping();
    }
  }
}, HEARTBEAT_INTERVAL);

setInterval(async () => {
  const metric = await generateMetric();
  addMetric(metric);
  broadcast({ type: "metric", data: metric }, "metrics");
}, 1000);

function gracefulShutdown(signal: string) {
  console.log(`\n${signal} received, shutting down gracefully...`);

  for (const [, client] of clients) {
    client.ws.close(1001, "Server shutting down");
  }

  wss.close(() => {
    httpServer.close(() => {
      console.log("Server closed");
      process.exit(0);
    });
  });

  setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 5000);
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

console.log(`Server running at http://localhost:${PORT}`);
console.log(`WebSocket server running at ws://localhost:${PORT}`);
console.log(`Swagger UI at http://localhost:${PORT}/swagger`);

httpServer.listen(PORT);
