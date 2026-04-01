import { OpenAPIHono, createRoute } from "@hono/zod-openapi";
import { getHistory } from "@/entities/metric";
import { metricsHistoryQuery, MetricsHistoryResponseSchema } from "./schemas";

export function createMetricsRouter() {
  const app = new OpenAPIHono();

  const metricsHistory = createRoute({
    method: "get",
    path: "/api/metrics/history",
    tags: ["Metrics"],
    summary: "Get metrics history",
    description: "Returns the last N data points of metrics",
    request: {
      query: metricsHistoryQuery,
    },
    responses: {
      200: {
        description: "Metrics history response",
        content: {
          "application/json": {
            schema: MetricsHistoryResponseSchema,
          },
        },
      },
    },
  });

  app.openapi(metricsHistory, (c) => {
    const { limit } = c.req.valid("query");
    const data = getHistory(limit);
    return c.json({ data });
  });

  return app;
}
