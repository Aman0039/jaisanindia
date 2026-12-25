import { defineConfig, devices } from "@playwright/test";

/** Runs against a site that is already up. Build and start it first; BASE_URL picks another address. */
export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "node_modules/.cache/playwright",
  timeout: 45_000,
  fullyParallel: true,
  workers: 4,
  reporter: "line",
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3000", launchOptions: { args: ["--enable-unsafe-swiftshader"] } },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } } },
  ],
});
