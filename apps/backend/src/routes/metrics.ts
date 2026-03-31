import { z } from "zod";
import os from "os";
import dns from "dns";

async function measureLatency(): Promise<number> {
  const start = Date.now();
  try {
    await new Promise<void>((resolve, reject) => {
      dns.lookup("localhost", (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    return Date.now() - start;
  } catch {
    return 1;
  }
}

export const MetricSchema = z.object({
  cpuUsage: z.number().min(0).max(100),
  ramUsage: z.number().min(0).max(100),
  ramTotal: z.number(),
  ramFree: z.number(),
  ramUsed: z.number(),
  latency: z.number().min(0),
  timestamp: z.number().int(),
});

export type Metric = z.infer<typeof MetricSchema>;

const history: Metric[] = [];

function getCpuUsage(): number {
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;

  for (const cpu of cpus) {
    for (const type in cpu.times) {
      totalTick += cpu.times[type as keyof typeof cpu.times];
    }
    totalIdle += cpu.times.idle;
  }

  const idle = totalIdle / cpus.length;
  const total = totalTick / cpus.length;
  const usage = 100 - (100 * idle / total);

  return Math.round(usage * 10) / 10;
}

function getRamUsage(): number {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  return Math.round((used / total) * 100 * 10) / 10;
}

function getRamDetails(): { total: number; free: number; used: number } {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  return {
    total: Math.round(total / (1024 * 1024 * 1024) * 10) / 10,
    free: Math.round(free / (1024 * 1024 * 1024) * 10) / 10,
    used: Math.round(used / (1024 * 1024 * 1024) * 10) / 10,
  };
}

let lastCpuTime = 0;
let lastCpuIdle = 0;

function getCpuUsageSmooth(): number {
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;

  for (const cpu of cpus) {
    const times = cpu.times;
    totalIdle += times.idle;
    totalTick += times.user + times.nice + times.sys + times.idle + times.irq;
  }

  if (lastCpuTime === 0) {
    lastCpuTime = totalTick;
    lastCpuIdle = totalIdle;
    return 0;
  }

  const idleDiff = totalIdle - lastCpuIdle;
  const tickDiff = totalTick - lastCpuTime;
  const usage = tickDiff > 0 ? (1 - idleDiff / tickDiff) * 100 : 0;

  lastCpuTime = totalTick;
  lastCpuIdle = totalIdle;

  return Math.max(0, Math.min(100, Math.round(usage * 10) / 10));
}

export async function generateMetric(): Promise<Metric> {
  const ramDetails = getRamDetails();
  return {
    cpuUsage: getCpuUsageSmooth(),
    ramUsage: getRamUsage(),
    ramTotal: ramDetails.total,
    ramFree: ramDetails.free,
    ramUsed: ramDetails.used,
    latency: await measureLatency(),
    timestamp: Date.now(),
  };
}

export function getHistory(limit: number) {
  return history.slice(-limit);
}

export function addMetric(metric: Metric) {
  history.push(metric);
  if (history.length > 100) {
    history.shift();
  }
}

export const metricsHistoryQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type MetricsHistoryQuery = z.infer<typeof metricsHistoryQuery>;

export const MetricsHistoryResponseSchema = z.object({
  data: z.array(MetricSchema),
});

export type MetricsHistoryResponse = z.infer<typeof MetricsHistoryResponseSchema>;

export async function generateInitialMetrics() {
  for (let i = 0; i < 50; i++) {
    addMetric(await generateMetric());
  }
}

generateInitialMetrics();
