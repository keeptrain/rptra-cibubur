import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

const env = loadEnv("development", process.cwd(), "");

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      "server-only": "/dev/null",
    },
  },
  test: {
    environment: "node",
    globals: true,
    restoreMocks: true,
    clearMocks: true,
    env: { ...env },
  },
});
