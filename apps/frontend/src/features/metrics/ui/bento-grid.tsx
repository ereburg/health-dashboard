"use client";

import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { latestCpuAtom, latestLatencyAtom, latestRamAtom, metricsCountAtom } from "@/entities/metrics";
import { useAtomValue } from "jotai";
import { Activity, Clock, Server, Zap } from "lucide-react";
import { memo } from "react";

const ICONS = { Zap, Server, Activity, Clock };
type IconKey = keyof typeof ICONS;

function MetricCardShell({
  icon,
  label,
  children,
}: { icon: IconKey; label: string; children: React.ReactNode }) {
  const Icon = ICONS[icon];
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 pb-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const MetricValue = memo(
  function MetricValue({ value }: { value: number | null }) {
    return (
      <div className="text-2xl font-bold font-mono">{value !== null ? value.toFixed(1) : "—"}</div>
    );
  },
  (prev, next) => prev.value === next.value
);

function CpuValue() {
  const value = useAtomValue(latestCpuAtom);
  return <MetricValue value={value} />;
}

function RamValue() {
  const value = useAtomValue(latestRamAtom);
  return <MetricValue value={value} />;
}

function LatencyValue() {
  const value = useAtomValue(latestLatencyAtom);
  return <MetricValue value={value} />;
}

function CountValue() {
  const value = useAtomValue(metricsCountAtom);
  return <MetricValue value={value} />;
}

const CpuCard = memo(
  function CpuCard() {
    return (
      <MetricCardShell icon="Zap" label="CPU Usage">
        <div className="flex gap-1 items-baseline">
          <CpuValue />
          <span className="text-sm ml-1 text-muted-foreground">%</span>
        </div>
      </MetricCardShell>
    );
  },
  () => true
);

const RamCard = memo(
  function RamCard() {
    return (
      <MetricCardShell icon="Server" label="RAM Usage">
        <div className="flex gap-1 items-baseline">
          <RamValue />
          <span className="text-sm ml-1 text-muted-foreground">%</span>
        </div>
      </MetricCardShell>
    );
  },
  () => true
);

const LatencyCard = memo(
  function LatencyCard() {
    return (
      <MetricCardShell icon="Activity" label="Latency">
        <div className="flex gap-1 items-baseline">
          <LatencyValue />
          <span className="text-sm ml-1 text-muted-foreground">ms</span>
        </div>
      </MetricCardShell>
    );
  },
  () => true
);

const CountCard = memo(
  function CountCard() {
    return (
      <MetricCardShell icon="Clock" label="Data Points">
        <CountValue />
      </MetricCardShell>
    );
  },
  () => true
);

const BentoGridInner = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <CpuCard />
      <RamCard />
      <LatencyCard />
      <CountCard />
    </div>
  );
};

export const BentoGrid = memo(BentoGridInner);