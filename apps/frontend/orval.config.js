import { defineConfig, defineGlobalSettings } from "@orval/core";

export default defineConfig({
  healthDashboard: {
    output: {
      target: "./src/hooks/generated.ts",
      schemas: "./src/types",
      client: "react-query",
      prettier: true,
    },
    input: {
      target: "http://localhost:3001/openapi.json",
    },
    hooks: {
      afterAllFilesWrite: "biome check --write --unsafe",
    },
  },
});

defineGlobalSettings({
  "biome": {
    "formatter": {
      "enabled": true,
      "indentStyle": "space",
      "indentWidth": 2,
      "lineWidth": 100,
    },
    "lint": {
      "enabled": true,
    },
  },
});
