import { defineConfig } from "@playwright/test";
import "dotenv/config";

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  retries: 1,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: {
    baseURL: process.env.BASE_URL || "https://app.apprabbit.com",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
});
