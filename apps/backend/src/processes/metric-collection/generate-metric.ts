import dns from "dns";
import { getCpuUsageSmooth, getRamUsage, getRamDetails } from "@/shared/lib/system-monitor";
import type { Metric } from "@/entities/metric";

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
