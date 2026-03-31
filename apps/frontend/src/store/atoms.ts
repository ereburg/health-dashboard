import { atom } from "jotai";
import type { Metric } from "@hd/shared/schemas";

export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";

export const connectionStatusAtom = atom<ConnectionStatus>("disconnected");

export const latencyAtom = atom<number | null>(null);

export const socketAtom = atom<WebSocket | null>(null);

export const metricsBufferAtom = atom<Metric[]>([]);

export const metricsLoadingAtom = atom<boolean>(true);

export const metricsErrorAtom = atom<string | null>(null);

export const chartDataAtom = atom((get) => {
  const buffer = get(metricsBufferAtom);
  return buffer.slice(-100);
});

export const latestCpuAtom = atom((get) => {
  const buffer = get(metricsBufferAtom);
  return buffer[buffer.length - 1]?.cpuUsage ?? null;
});

export const latestRamAtom = atom((get) => {
  const buffer = get(metricsBufferAtom);
  return buffer[buffer.length - 1]?.ramUsage ?? null;
});

export const latestLatencyAtom = atom((get) => {
  const buffer = get(metricsBufferAtom);
  return buffer[buffer.length - 1]?.latency ?? null;
});

export const metricsCountAtom = atom((get) => {
  return get(metricsBufferAtom).length;
});
