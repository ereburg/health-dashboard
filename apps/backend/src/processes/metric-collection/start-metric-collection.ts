import { addMetric } from "@/entities/metric";
import { generateMetric } from "./generate-metric";

export function startMetricCollection(
  intervalMs: number,
  onMetricGenerated?: (metric: Awaited<ReturnType<typeof generateMetric>>) => void
): { stop: () => void } {
  const timerId = setInterval(async () => {
    const metric = await generateMetric();
    addMetric(metric);
    onMetricGenerated?.(metric);
  }, intervalMs);

  return {
    stop: () => clearInterval(timerId),
  };
}
