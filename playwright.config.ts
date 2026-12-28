import { defineConfig, devices } from "@playwright/test";

const port = 3851;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `node scripts/ci-prepare-local-store.mjs && NODE_ENV=development PLAYWRIGHT_E2E=1 npx next dev -p ${port} -H 127.0.0.1`,
    env: { PLAYWRIGHT_E2E: "1" },
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});