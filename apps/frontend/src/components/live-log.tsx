"use client";

import { useAtomValue } from "jotai";
import { useState, useEffect, useRef, memo } from "react";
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

const MAX_LOGS = 50;

const LogItem = memo(function LogItem({ log }: { log: LogEntry }) {
  const time = new Date(log.timestamp).toLocaleTimeString();
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-muted-foreground shrink-0">{time}</span>
      <Badge variant={typeVariants[log.type]}>{log.type}</Badge>
      <span className="text-foreground truncate">{log.message}</span>
    </div>
  );
});

const EmptyState = memo(function EmptyState() {
  return <div className="text-muted-foreground p-4">Waiting for data...</div>;
});

const LogList = memo(function LogList({ logs }: { logs: LogEntry[] }) {
  return (
    <div className="flex flex-col gap-2">
      {logs.map((log) => (
        <LogItem key={log.id} log={log} />
      ))}
    </div>
  );
});

const LiveLogShell = memo(function LiveLogShell({ children }: { children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>System Events</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] overflow-y-auto font-mono text-sm">{children}</div>
      </CardContent>
    </Card>
  );
});

function LiveLogData() {
  const metrics = useAtomValue(metricsBufferAtom);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const lastTimestampRef = useRef(0);

  useEffect(() => {
    const latestMetric = metrics[metrics.length - 1];
    if (!latestMetric || latestMetric.timestamp === lastTimestampRef.current) return;

    lastTimestampRef.current = latestMetric.timestamp;
    const newLog: LogEntry = {
      id: String(latestMetric.timestamp),
      type: latestMetric.cpuUsage > 80 ? "WARNING" : "INFO",
      message:
        latestMetric.cpuUsage > 80
          ? `High CPU usage: ${latestMetric.cpuUsage.toFixed(1)}%`
          : `Metric update | CPU: ${latestMetric.cpuUsage.toFixed(1)}% RAM: ${latestMetric.ramUsage.toFixed(1)}%`,
      timestamp: latestMetric.timestamp,
    };
    setLogs((prev) => [newLog, ...prev].slice(0, MAX_LOGS));
  }, [metrics]);

  return logs.length === 0 ? <EmptyState /> : <LogList logs={logs} />;
}

function LiveLogWithShell() {
  return (
    <LiveLogShell>
      <LiveLogData />
    </LiveLogShell>
  );
}

export const LiveLog = memo(LiveLogWithShell, () => true);