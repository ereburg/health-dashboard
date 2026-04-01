"use client";

import { Dashboard } from "@/widgets/dashboard";
import { WebSocketProvider } from "@/shared/hooks/websocket-provider";

export default function Home() {
  return (
    <WebSocketProvider>
      <Dashboard />
    </WebSocketProvider>
  );
}