import { createServer } from "node:http";
import { WebSocketServer, WebSocket, RawData } from "ws";
import { createOpenApiApp } from "@/shared/api/openapi";
import { createMetricsRouter } from "@/features/metrics";
import { PORT, WS, METRIC_COLLECTION_INTERVAL_MS } from "@/app/config";
import { seedInitialMetrics } from "@/processes/metric-collection/seed-initial";
import { startMetricCollection } from "@/processes/metric-collection/start-metric-collection";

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

function broadcast(message: unknown, channel = "metrics"): void {
  const payload = JSON.stringify(message);

  for (const [, client] of clients) {
    if (client.subscribed.has(channel) && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(payload);
    }
  }
}

function handleClientMessage(client: Client, message: unknown): void {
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

const apiApp = createOpenApiApp();
const metricsRouter = createMetricsRouter();
apiApp.route("/", metricsRouter);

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

  if (
    url.startsWith("/api/") ||
    url === "/openapi.json" ||
    url.startsWith("/swagger")
  ) {
    const fakeReq = new Request(`http://localhost:${PORT}${url}`, {
      method: req.method,
      headers: new Headers(req.headers as Record<string, string>),
    });

    const response = await apiApp.fetch(fakeReq);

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
    const dataStr = Array.isArray(data)
      ? Buffer.concat(data as Buffer[]).toString()
      : (data as Buffer).toString();
    if (isBinary || dataStr.length > WS.MAX_MESSAGE_SIZE) {
      ws.close(4004, "Invalid message format");
      return;
    }

    try {
      const message = JSON.parse(dataStr);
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

  ws.send(
    JSON.stringify({ type: "welcome", clientId, timestamp: Date.now() })
  );
});

setInterval(() => {
  const now = Date.now();
  for (const [id, client] of clients) {
    if (now - client.lastPing > WS.PING_TIMEOUT) {
      client.ws.close(4002, "Ping timeout");
      clients.delete(id);
    } else if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.ping();
    }
  }
}, WS.HEARTBEAT_INTERVAL);

startMetricCollection(METRIC_COLLECTION_INTERVAL_MS, (metric) => {
  broadcast({ type: "metric", data: metric }, "metrics");
});

function gracefulShutdown(signal: string): void {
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

async function bootstrap(): Promise<void> {
  await seedInitialMetrics();

  httpServer.listen(PORT);

  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`WebSocket server running at ws://localhost:${PORT}`);
  console.log(`Swagger UI at http://localhost:${PORT}/swagger`);
}

bootstrap();
