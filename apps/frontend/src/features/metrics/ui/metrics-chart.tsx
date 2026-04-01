"use client";

import { useAtomValue } from "jotai";
import { memo, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { metricsBufferAtom, metricsLoadingAtom, metricsErrorAtom } from "@/entities/metrics";
import type { Metric } from "@hd/shared/schemas";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { useTheme } from "next-themes";

function useAxisColor() {
  const { theme } = useTheme();
  return useMemo(() => (theme === "dark" ? "#9ca3af" : "#374151"), [theme]);
}

function ChartSkeleton({ title }: { title: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[250px] w-full" />
      </CardContent>
    </Card>
  );
}

function ChartError({ title, error }: { title: string; error: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-[250px] flex items-center justify-center text-destructive">
        Error: {error}
      </CardContent>
    </Card>
  );
}

const ChartShell = memo(function ChartShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  );
});

const ChartContent = memo(function ChartContent({
  data,
  color,
}: {
  data: { time: string; value: number }[];
  color: string;
}) {
  const axisColor = useAxisColor();

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="time"
            stroke={axisColor}
            tick={{ fontSize: 10, fill: axisColor }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke={axisColor}
            tick={{ fontSize: 10, fill: axisColor }}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
              color: "hsl(var(--foreground))",
            }}
            formatter={(value) => [`${value}%`, "Usage"]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}, (prev, next) => prev.data === next.data && prev.color === next.color);

const RamInfo = memo(function RamInfo({ used, total, free }: { used: number; total: number; free: number }) {
  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="flex items-center gap-1.5">
        <div className="size-2 rounded-full bg-emerald-500" />
        <span className="text-muted-foreground">{used} GB</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="size-2 rounded-full bg-blue-500" />
        <span className="text-muted-foreground">{total} GB</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="size-2 rounded-full bg-orange-500" />
        <span className="text-muted-foreground">{free} GB free</span>
      </div>
    </div>
  );
}, (prev, next) => prev.used === next.used && prev.total === next.total && prev.free === next.free);

function CpuChartData() {
  const metrics = useAtomValue(metricsBufferAtom);
  const loading = useAtomValue(metricsLoadingAtom);
  const error = useAtomValue(metricsErrorAtom);

  const data = useMemo(
    () =>
      metrics.map((m: Metric) => ({
        time: new Date(m.timestamp).toLocaleTimeString(),
        value: Math.round(m.cpuUsage * 10) / 10,
      })),
    [metrics]
  );

  if (loading) return <ChartSkeleton title="CPU Usage" />;
  if (error) return <ChartError title="CPU Usage" error={error} />;

  return <ChartContent data={data} color="#22c55e" />;
}

function RamChartData() {
  const metrics = useAtomValue(metricsBufferAtom);
  const loading = useAtomValue(metricsLoadingAtom);
  const error = useAtomValue(metricsErrorAtom);
  const latest = metrics[metrics.length - 1];

  const data = useMemo(
    () =>
      metrics.map((m: Metric) => ({
        time: new Date(m.timestamp).toLocaleTimeString(),
        value: Math.round(m.ramUsage * 10) / 10,
      })),
    [metrics]
  );

  if (loading) return <ChartSkeleton title="RAM Usage" />;
  if (error) return <ChartError title="RAM Usage" error={error} />;

  return (
    <div className="flex flex-col gap-4">
      {latest && <RamInfo used={latest.ramUsed} total={latest.ramTotal} free={latest.ramFree} />}
      <ChartContent data={data} color="#3b82f6" />
    </div>
  );
}

function CpuChartWithShell() {
  return (
    <ChartShell title="CPU Usage">
      <CpuChartData />
    </ChartShell>
  );
}

function RamChartWithShell() {
  return (
    <ChartShell title="RAM Usage">
      <RamChartData />
    </ChartShell>
  );
}

export const CpuChart = memo(CpuChartWithShell);
export const RamChart = memo(RamChartWithShell);