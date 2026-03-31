import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { metricsApp, addMetric, generateMetric } from "./routes/app";

const PORT = parseInt(process.env.PORT || "3001");

const httpServer = createServer(metricsApp.fetch);

const wss = new WebSocketServer({ server: httpServer });

const clients = new Set<WebSocket>();

wss.on("connection", (ws) => {
  clients.add(ws);
  ws.on("close", () => {
    clients.delete(ws);
  });
});

setInterval(async () => {
  const metric = await generateMetric();
  addMetric(metric);
  const payload = JSON.stringify(metric);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}, 1000);

console.log(`Server running at http://localhost:${PORT}`);
console.log(`WebSocket server running at ws://localhost:${PORT}`);
console.log(`Swagger UI at http://localhost:${PORT}/swagger`);

httpServer.listen(PORT);
