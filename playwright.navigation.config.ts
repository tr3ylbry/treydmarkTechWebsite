import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.NAVIGATION_BASE_URL || "http://127.0.0.1:3150";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: /navigation-(?:reflow|escape)\.spec\.ts$/,
  reporter: "list",
  workers: 1,
  use: { baseURL, contextOptions: { reducedMotion: "reduce" }, serviceWorkers: "block", screenshot: "only-on-failure" },
  webServer: process.env.NAVIGATION_BASE_URL
    ? undefined
    : {
        command: "npm run dev -- --hostname 127.0.0.1 --port 3150",
        url: baseURL,
        reuseExistingServer: false,
      },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  ],
});
