"use client";

import { useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import { metricsBufferAtom } from "@/store/atoms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type LogEntry = {
  id: string;
  type: "INFO" | "WARNING" | "ERROR" | "SUCCESS";
  message: string;
  timestamp: number;
};

const typeVariants: Record<LogEntry["type"], "secondary" | "destructive" | "default"> = {
  INFO: "secondary",
  WARNING: "default",
  ERROR: "destructive",
  SUCCESS: "default",
};

export function LiveLog() {
  const metrics = useAtomValue(metricsBufferAtom);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    if (metrics.length > 0) {
      const latest = metrics[metrics.length - 1];
      const newLog: LogEntry = {
        id: `${latest.timestamp}-${Math.random()}`,
        type: latest.cpuUsage > 80 ? "WARNING" : "INFO",
        message:
          latest.cpuUsage > 80
            ? `High CPU usage: ${latest.cpuUsage.toFixed(1)}%`
            : `Metric update | CPU: ${latest.cpuUsage.toFixed(1)}% RAM: ${latest.ramUsage.toFixed(1)}%`,
        timestamp: latest.timestamp,
      };

      setLogs((prev) => [newLog, ...prev].slice(0, 50));
    }
  }, [metrics]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Events</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] overflow-y-auto font-mono text-sm">
          {logs.length === 0 ? (
            <div className="text-muted-foreground p-4">Waiting for data...</div>
          ) : (
            <div className="flex flex-col gap-2">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <Badge variant={typeVariants[log.type]}>{log.type}</Badge>
                  <span className="text-foreground truncate">{log.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
