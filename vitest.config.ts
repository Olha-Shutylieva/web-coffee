import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "src/collection.ts",
        "src/paginate.ts",
        "src/filters.ts",
        "src/storage.ts",
        "src/http-service.ts",
        "src/parse.ts",
        "src/guards.ts",
        "src/validators.ts",
        "src/debounce.ts",
        "src/retry.ts",
      ],
      thresholds: {
        lines: 80,
      },
    },
  },
});
