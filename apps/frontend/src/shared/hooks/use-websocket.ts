"use client";

import { useEffect, useRef, useCallback, useMemo } from "react";
import { useSetAtom, useAtomValue } from "jotai";
import { useQueryClient } from "@tanstack/react-query";
import {
  socketAtom,
  connectionStatusAtom,
  latencyAtom,
  metricsBufferAtom,
  metricsLoadingAtom,
  metricsErrorAtom,
} from "@/entities/metrics";
import type { Metric } from "@hd/shared/schemas";

const WS_URL = "ws://localhost:3001";
const MAX_POINTS = 300;
const RECONNECT_BASE_DELAY = 1000;
const RECONNECT_MAX_DELAY = 30000;
const MAX_LATENCY_HISTORY = 20;

interface WelcomeMessage {
  type: "welcome";
  clientId: string;
  timestamp: number;
}

interface PongMessage {
  type: "pong";
  timestamp: number;
}

interface MetricMessage {
  type: "metric";
  data: Metric;
}

type ServerMessage = WelcomeMessage | PongMessage | MetricMessage;

function isValidMessage(data: unknown): data is ServerMessage {
  if (!data || typeof data !== "object") return false;
  const msg = data as Record<string, unknown>;
  return msg.type === "welcome" || msg.type === "pong" || msg.type === "metric";
}

export function useWebSocket() {
  const setSocket = useSetAtom(socketAtom);
  const setStatus = useSetAtom(connectionStatusAtom);
  const setLatency = useSetAtom(latencyAtom);
  const setBuffer = useSetAtom(metricsBufferAtom);
  const queryClient = useQueryClient();

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPing = useRef(0);
  const latencyHistory = useRef<number[]>([]);
  const mounted = useRef(true);

  const connect = useCallback(() => {
    if (!mounted.current) return;

    setStatus("connecting");
    const ws = new WebSocket(WS_URL);
    ws.binaryType = "arraybuffer";
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mounted.current) {
        ws.close();
        return;
      }
      setStatus("connected");
      setSocket(ws);
      reconnectAttempts.current = 0;

      pingInterval.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          lastPing.current = Date.now();
          ws.send(JSON.stringify({ type: "ping" }));
        }
      }, 5000);
    };

    ws.onmessage = (event) => {
      if (!mounted.current) return;

      try {
        let data: unknown;
        if (event.data instanceof ArrayBuffer) {
          const decoder = new TextDecoder();
          data = JSON.parse(decoder.decode(new Uint8Array(event.data).slice(1)));
        } else {
          data = JSON.parse(event.data);
        }

        if (!isValidMessage(data)) return;

        switch (data.type) {
          case "metric":
            if (data.data && typeof data.data === "object") {
              const metric = data.data as Metric;
              if (metric.cpuUsage !== undefined) {
                setBuffer((prev: Metric[]) => {
                  const next = [...prev, metric];
                  if (next.length > MAX_POINTS) {
                    return next.slice(-MAX_POINTS);
                  }
                  return next;
                });
              }
            }
            break;

          case "pong":
            if (data.timestamp) {
              const latency = Date.now() - data.timestamp;
              if (latency > 0 && latency < 10000) {
                latencyHistory.current.push(latency);
                if (latencyHistory.current.length > MAX_LATENCY_HISTORY) {
                  latencyHistory.current.shift();
                }
                const avgLatency = Math.round(
                  latencyHistory.current.reduce((a, b) => a + b, 0) /
                    latencyHistory.current.length
                );
                setLatency(avgLatency);
              }
            }
            break;

          case "welcome":
            break;
        }
      } catch {
        console.debug("WS parse error");
      }
    };

    ws.onerror = () => {
      setStatus("error");
    };

    ws.onclose = () => {
      if (!mounted.current) return;

      setStatus("disconnected");
      setSocket(null);

      if (pingInterval.current) {
        clearInterval(pingInterval.current);
        pingInterval.current = null;
      }

      queryClient.invalidateQueries({ queryKey: ["metricsHistory"] });

      const delay = Math.min(
        RECONNECT_BASE_DELAY * Math.pow(2, reconnectAttempts.current),
        RECONNECT_MAX_DELAY
      );

      reconnectTimeout.current = setTimeout(() => {
        if (mounted.current) {
          reconnectAttempts.current++;
          connect();
        }
      }, delay);
    };
  }, [setSocket, setStatus, setLatency, setBuffer, queryClient]);

  useEffect(() => {
    mounted.current = true;
    connect();

    return () => {
      mounted.current = false;

      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
        reconnectTimeout.current = null;
      }

      if (pingInterval.current) {
        clearInterval(pingInterval.current);
        pingInterval.current = null;
      }

      if (wsRef.current) {
        wsRef.current.close(1000, "Client disconnect");
        wsRef.current = null;
      }
    };
  }, [connect]);
}

export function useInitialMetrics() {
  const setBuffer = useSetAtom(metricsBufferAtom);
  const setLoading = useSetAtom(metricsLoadingAtom);
  const setError = useSetAtom(metricsErrorAtom);
  const buffer = useAtomValue(metricsBufferAtom);
  const hasInitialData = useRef(false);

  const fetchData = useCallback(async () => {
    if (hasInitialData.current) return;
    
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("http://localhost:3001/api/metrics/history?limit=100");
      
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      
      const json = (await res.json()) as { data: Metric[] };
      
      if (json.data?.length) {
        hasInitialData.current = true;
        setBuffer(json.data);
      }
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [setBuffer, setLoading, setError]);

  useEffect(() => {
    if (buffer.length > 0) {
      hasInitialData.current = true;
      return;
    }
    fetchData();
  }, [buffer.length, fetchData]);
}