import type { Metric } from "../schema";

const history: Metric[] = [];

export function addMetric(metric: Metric): void {
  history.push(metric);
  if (history.length > 100) {
    history.shift();
  }
}

export function getHistory(limit: number): Metric[] {
  return history.slice(-limit);
}

export function clearHistory(): void {
  history.length = 0;
}
