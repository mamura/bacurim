import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/lifecycle",
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: "http://127.0.0.1:3100", trace: "retain-on-failure" },
  webServer: {
    command: "npm run build && node scripts/start-production-test.mjs",
    wait: { stdout: /Ready in/ },
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      NEXT_PUBLIC_API_ORIGIN: "http://127.0.0.1:8011",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
