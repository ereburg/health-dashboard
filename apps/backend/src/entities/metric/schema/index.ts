import { z } from "zod";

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
