"use client";

import { useAtomValue } from "jotai";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { metricsBufferAtom } from "@/store/atoms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "next-themes";
import { useMemo } from "react";

function MetricCard({
  title,
  dataKey,
  color,
  data,
}: {
  title: string;
  dataKey: string;
  color: string;
  data: { time: string; value: number }[];
}) {
  const { theme } = useTheme();
  
  const axisColor = useMemo(() => {
    return theme === "dark" ? "#9ca3af" : "#374151";
  }, [theme]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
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
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  color: "hsl(var(--foreground))",
                }}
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

export function CpuChart() {
  const metrics = useAtomValue(metricsBufferAtom);

  const data = metrics.map((m) => ({
    time: new Date(m.timestamp).toLocaleTimeString(),
    value: Math.round(m.cpuUsage * 10) / 10,
  }));

  return <MetricCard title="CPU Usage" dataKey="cpu" color="#22c55e" data={data} />;
}

export function RamChart() {
  const metrics = useAtomValue(metricsBufferAtom);

  const data = metrics.map((m) => ({
    time: new Date(m.timestamp).toLocaleTimeString(),
    value: Math.round(m.ramUsage * 10) / 10,
  }));

  return <MetricCard title="RAM Usage" dataKey="ram" color="#3b82f6" data={data} />;
}
