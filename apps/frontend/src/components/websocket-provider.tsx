"use client";

import { useWebSocket } from "@/hooks/use-websocket";

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  useWebSocket();
  return <>{children}</>;
}