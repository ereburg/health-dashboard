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
import { metricsBufferAtom, metricsLoadingAtom, metricsErrorAtom } from "@/store/atoms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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

function MetricChartInner({
  title,
  dataKey,
  color,
  data,
  children,
}: {
  title: string;
  dataKey: string;
  color: string;
  data: { time: string; value: number }[];
  children?: React.ReactNode;
}) {
  const axisColor = useAxisColor();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{title}</CardTitle>
        {children}
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  );
}

const MetricChart = memo(MetricChartInner);

export function CpuChart() {
  const metrics = useAtomValue(metricsBufferAtom);
  const loading = useAtomValue(metricsLoadingAtom);
  const error = useAtomValue(metricsErrorAtom);

  const data = useMemo(
    () =>
      metrics.map((m) => ({
        time: new Date(m.timestamp).toLocaleTimeString(),
        value: Math.round(m.cpuUsage * 10) / 10,
      })),
    [metrics]
  );

  if (loading) {
    return <ChartSkeleton title="CPU Usage" />;
  }

  if (error) {
    return <ChartError title="CPU Usage" error={error} />;
  }

  return <MetricChart title="CPU Usage" dataKey="cpu" color="#22c55e" data={data} />;
}

export function RamChart() {
  const metrics = useAtomValue(metricsBufferAtom);
  const loading = useAtomValue(metricsLoadingAtom);
  const error = useAtomValue(metricsErrorAtom);
  const latest = metrics[metrics.length - 1];

  const data = useMemo(
    () =>
      metrics.map((m) => ({
        time: new Date(m.timestamp).toLocaleTimeString(),
        value: Math.round(m.ramUsage * 10) / 10,
      })),
    [metrics]
  );

  if (loading) {
    return <ChartSkeleton title="RAM Usage" />;
  }

  if (error) {
    return <ChartError title="RAM Usage" error={error} />;
  }

  return (
    <MetricChart title="RAM Usage" dataKey="ram" color="#3b82f6" data={data}>
      {latest && (
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">{latest.ramUsed} GB</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-blue-500" />
            <span className="text-muted-foreground">{latest.ramTotal} GB</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-orange-500" />
            <span className="text-muted-foreground">{latest.ramFree} GB free</span>
          </div>
        </div>
      )}
    </MetricChart>
  );
}