import { OpenAPIHono, createRoute } from "@hono/zod-openapi";
import {
  getHistory,
  metricsHistoryQuery,
  MetricsHistoryResponseSchema,
  addMetric,
  generateMetric,
} from "./metrics";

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

const app = new OpenAPIHono();

app.openapi(metricsHistory, (c) => {
  const { limit } = c.req.valid("query");
  const data = getHistory(limit);
  return c.json({ data });
});

app.doc("/openapi.json", {
  openapi: "3.0.0",
  info: {
    title: "Health Dashboard API",
    version: "1.0.0",
    description: "Real-time Infrastructure Health Dashboard API",
  },
});

app.get("/swagger", (c) =>
  c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Health Dashboard API</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.11.0/swagger-ui.css">
    </head>
    <body>
      <div id="swagger-ui"></div>
      <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
      <script>
        SwaggerUI({ url: "/openapi.json" });
      </script>
    </body>
    </html>
  `)
);

export const metricsApp = app;
export { addMetric, generateMetric };
