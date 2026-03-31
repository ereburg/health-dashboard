"use client";

import { useAtomValue } from "jotai";
import { Wifi, WifiOff, AlertCircle } from "lucide-react";
import { memo, useMemo } from "react";
import { connectionStatusAtom, latencyAtom } from "@/store/atoms";
import { Card, CardContent } from "@/components/ui/card";

const statusConfig = {
  connecting: { icon: Wifi, color: "text-yellow-500", label: "Connecting..." },
  connected: { icon: Wifi, color: "text-green-500", label: "Connected" },
  disconnected: { icon: WifiOff, color: "text-muted-foreground", label: "Disconnected" },
  error: { icon: AlertCircle, color: "text-destructive", label: "Error" },
};

const ConnectionStatusInner = () => {
  const status = useAtomValue(connectionStatusAtom);
  const latency = useAtomValue(latencyAtom);
  const config = statusConfig[status];
  const Icon = config.icon;

  const latencyDisplay = useMemo(
    () => (latency !== null ? String(latency) : null),
    [latency]
  );

  return (
    <Card className="bg-transparent border-none shadow-none">
      <CardContent className="flex items-center gap-3 py-0">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${config.color}`} />
          <span className="text-sm text-muted-foreground">{config.label}</span>
        </div>
        {latencyDisplay !== null && (
          <div className="text-xs text-muted-foreground">
            <span className="text-foreground font-mono">{latencyDisplay}</span>ms
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const ConnectionStatus = memo(ConnectionStatusInner, (prev, next) => {
  return true;
});
