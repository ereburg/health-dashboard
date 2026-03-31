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

export const EventSchema = z.object({
  id: z.string(),
  type: z.enum(["INFO", "WARNING", "ERROR", "SUCCESS"]),
  message: z.string(),
  timestamp: z.number().int(),
});

export type Event = z.infer<typeof EventSchema>;

export const MetricsHistoryResponseSchema = z.object({
  data: z.array(MetricSchema),
});

export type MetricsHistoryResponse = z.infer<typeof MetricsHistoryResponseSchema>;
