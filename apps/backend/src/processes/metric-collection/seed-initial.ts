import { addMetric } from "@/entities/metric";
import { generateMetric } from "./generate-metric";

const INITIAL_METRICS_COUNT = 50;

export async function seedInitialMetrics(): Promise<void> {
  for (let i = 0; i < INITIAL_METRICS_COUNT; i++) {
    addMetric(await generateMetric());
  }
}
