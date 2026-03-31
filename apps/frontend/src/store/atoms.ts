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
