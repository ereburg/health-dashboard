export const PORT = Number.parseInt(process.env.PORT || "3001");

export const METRIC_COLLECTION_INTERVAL_MS = 1000;

export const WS = {
  HEARTBEAT_INTERVAL: 30000,
  PING_TIMEOUT: 10000,
  MAX_MESSAGE_SIZE: 64 * 1024,
};
