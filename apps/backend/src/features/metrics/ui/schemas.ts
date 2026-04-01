import { z } from "zod";
import { MetricSchema } from "@/entities/metric";

export const metricsHistoryQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type MetricsHistoryQuery = z.infer<typeof metricsHistoryQuery>;

export const MetricsHistoryResponseSchema = z.object({
  data: z.array(MetricSchema),
});

export type MetricsHistoryResponse = z.infer<typeof MetricsHistoryResponseSchema>;
