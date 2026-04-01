import { OpenAPIHono } from "@hono/zod-openapi";

export function createOpenApiApp() {
  const app = new OpenAPIHono();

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

  return app;
}
