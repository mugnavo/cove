import { randomBytes } from "node:crypto";

import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

// Never inherit the application's DATABASE_URL. PostgreSQL query parameters can
// override the host or database, so accept only a plain local connection URL.
const testDatabase = URL.parse(
  process.env.E2E_DATABASE_URL ?? "postgresql://postgres:password@localhost:5432/cove_e2e",
);
if (
  !testDatabase ||
  !["postgres:", "postgresql:"].includes(testDatabase.protocol) ||
  !["localhost", "127.0.0.1", "[::1]"].includes(testDatabase.hostname) ||
  !/^\/[a-zA-Z0-9_-]+_e2e$/.test(testDatabase.pathname) ||
  testDatabase.search ||
  testDatabase.hash
) {
  throw new Error(
    "E2E_DATABASE_URL must point to a local PostgreSQL database ending in _e2e without query parameters or fragments.",
  );
}

export default defineConfig({
  testDir: "./e2e",
  outputDir: ".cache/playwright",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "vp run build && vp run start:e2e",
    env: {
      NODE_ENV: "production",
      PORT: String(PORT),
      VITE_BASE_URL: baseURL,
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? randomBytes(32).toString("base64url"),
      DATABASE_URL: testDatabase.href,
    },
    url: baseURL,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 500 },
    timeout: 120_000,
  },
});
