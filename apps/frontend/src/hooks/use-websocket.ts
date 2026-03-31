"use client";

import { useEffect, useRef } from "react";
import { useSetAtom, useAtomValue } from "jotai";
import { useQueryClient } from "@tanstack/react-query";
import {
  socketAtom,
  connectionStatusAtom,
  latencyAtom,
  metricsBufferAtom,
} from "@/store/atoms";
import type { Metric } from "@hd/shared/schemas";

const WS_URL = "ws://localhost:3001";
const MAX_POINTS = 100;

export function useWebSocket() {
  const setSocket = useSetAtom(socketAtom);
  const setStatus = useSetAtom(connectionStatusAtom);
  const setLatency = useSetAtom(latencyAtom);
  const setBuffer = useSetAtom(metricsBufferAtom);
  const queryClient = useQueryClient();
  const pingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPing = useRef<number>(0);

  useEffect(() => {
    setStatus("connecting");
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      setStatus("connected");
      setSocket(ws);

      pingInterval.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          lastPing.current = Date.now();
          ws.send(JSON.stringify({ type: "ping" }));
        }
      }, 1000);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as Metric;

        if (data.cpuUsage !== undefined) {
          setBuffer((prev) => [...prev, data].slice(-MAX_POINTS));
        }

        if (data.latency !== undefined && data.latency < 1000) {
          const pongTime = Date.now();
          const latency = pongTime - lastPing.current;
          if (latency > 0 && latency < 10000) {
            setLatency(latency);
          }
        }
      } catch {
        console.error("Failed to parse WS message");
      }
    };

    ws.onerror = () => {
      setStatus("error");
    };

    ws.onclose = () => {
      setStatus("disconnected");
      setSocket(null);
      if (pingInterval.current) {
        clearInterval(pingInterval.current);
      }
      queryClient.invalidateQueries({ queryKey: ["metricsHistory"] });
    };

    return () => {
      if (pingInterval.current) {
        clearInterval(pingInterval.current);
      }
      ws.close();
    };
  }, []);
}

export function useInitialMetrics() {
  const setBuffer = useSetAtom(metricsBufferAtom);

  useEffect(() => {
    async function fetchInitialData() {
      try {
        const res = await fetch("http://localhost:3001/api/metrics/history?limit=50");
        const json = (await res.json()) as { data: Metric[] };
        if (json.data && Array.isArray(json.data)) {
          setBuffer(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch initial metrics:", err);
      }
    }
    fetchInitialData();
  }, []);
}
