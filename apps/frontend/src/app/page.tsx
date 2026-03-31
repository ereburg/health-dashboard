"use client";

import { BentoGrid } from "@/components/bento-grid";
import { CpuChart, RamChart } from "@/components/metrics-chart";
import { LiveLog } from "@/components/live-log";
import { ConnectionStatus } from "@/components/connection-status";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { WebSocketProvider } from "@/components/websocket-provider";
import { useInitialMetrics } from "@/hooks/use-websocket";
import { memo } from "react";

function InitialMetricsLoader() {
  useInitialMetrics();
  return null;
}

const DashboardLayout = memo(function DashboardLayout() {
  return (
    <div className="min-h-screen p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Health Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Real-time Infrastructure Monitoring
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ThemeSwitcher />
          <ConnectionStatus />
        </div>
      </header>

      <BentoGrid />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CpuChart />
        <RamChart />
        <LiveLog />
      </div>
    </div>
  );
});

export default function Home() {
  return (
    <WebSocketProvider>
      <InitialMetricsLoader />
      <DashboardLayout />
    </WebSocketProvider>
  );
}
