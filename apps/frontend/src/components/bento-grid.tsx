"use client";

import { Activity, Server, Zap, Clock } from "lucide-react";
import { useAtomValue } from "jotai";
import { metricsBufferAtom } from "@/store/atoms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function MetricCard({
  icon: Icon,
  label,
  value,
  unit,
}: {
  icon: React.ElementType;
  label: string;
  value: number | null;
  unit: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 pb-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono">
          {value !== null ? value.toFixed(1) : "—"}
          <span className="text-sm ml-1 text-muted-foreground">{unit}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function BentoGrid() {
  const metrics = useAtomValue(metricsBufferAtom);
  const latest = metrics[metrics.length - 1];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <MetricCard
        icon={Zap}
        label="CPU Usage"
        value={latest?.cpuUsage ?? null}
        unit="%"
      />
      <MetricCard
        icon={Server}
        label="RAM Usage"
        value={latest?.ramUsage ?? null}
        unit="%"
      />
      <MetricCard
        icon={Activity}
        label="Latency"
        value={latest?.latency ?? null}
        unit="ms"
      />
      <MetricCard
        icon={Clock}
        label="Data Points"
        value={metrics.length}
        unit=""
      />
    </div>
  );
}
