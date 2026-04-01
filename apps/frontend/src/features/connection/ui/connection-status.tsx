"use client";

import { useAtomValue } from "jotai";
import { Wifi, WifiOff, AlertCircle } from "lucide-react";
import { memo, useMemo } from "react";
import { connectionStatusAtom, latencyAtom } from "@/entities/metrics";
import { Card, CardContent } from "@/shared/ui/card";

const statusConfig = {
  connecting: { icon: Wifi, color: "text-yellow-500", label: "Connecting..." },
  connected: { icon: Wifi, color: "text-green-500", label: "Connected" },
  disconnected: { icon: WifiOff, color: "text-muted-foreground", label: "Disconnected" },
  error: { icon: AlertCircle, color: "text-destructive", label: "Error" },
};

const StatusIcon = memo(function StatusIcon({ status }: { status: keyof typeof statusConfig }) {
  const config = statusConfig[status];
  const Icon = config.icon;
  return <Icon className={`h-4 w-4 ${config.color}`} />;
}, (prev, next) => prev.status === next.status);

const StatusLabel = memo(function StatusLabel({ status }: { status: keyof typeof statusConfig }) {
  return <span className="text-sm text-muted-foreground">{statusConfig[status].label}</span>;
}, (prev, next) => prev.status === next.status);

const LatencyDisplay = memo(function LatencyDisplay({ latency }: { latency: number | null }) {
  if (latency === null) return null;
  return (
    <div className="text-xs text-muted-foreground">
      <span className="text-foreground font-mono">{latency}</span>ms
    </div>
  );
}, (prev, next) => prev.latency === next.latency);

const ConnectionStatusShell = memo(function ConnectionStatusShell({ children }: { children: React.ReactNode }) {
  return (
    <Card className="bg-transparent border-none shadow-none">
      <CardContent className="flex items-center gap-3 py-0">{children}</CardContent>
    </Card>
  );
});

function ConnectionStatusContent() {
  const status = useAtomValue(connectionStatusAtom);
  const latency = useAtomValue(latencyAtom);

  return (
    <ConnectionStatusShell>
      <div className="flex items-center gap-2">
        <StatusIcon status={status} />
        <StatusLabel status={status} />
      </div>
      <LatencyDisplay latency={latency} />
    </ConnectionStatusShell>
  );
}

export const ConnectionStatus = memo(ConnectionStatusContent, () => true);