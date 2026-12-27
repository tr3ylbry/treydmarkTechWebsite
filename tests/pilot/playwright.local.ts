import { defineConfig, devices } from "@playwright/test";
import base from "../../playwright.config";

const url = "http://localhost:3188";
const compiled = process.env.STUDIO_COMPILED_TEST === "1";
export default defineConfig({
  ...base,
  testDir: "../e2e",
  // Next dev streams metadata during navigation; use the production build for canonical assertions.
  testMatch: compiled
    ? ["**/*.spec.ts"]
    : ["contact-hardening.spec.ts", "studio-analytics.spec.ts"],
  workers: 2,
  projects: [
    ...(base.projects ?? []),
    ...(!compiled ? [{ name: "mobile", use: devices["iPhone 13"] }] : []),
  ],
  use: { ...base.use, baseURL: url },
  webServer: {
    command: "npm run " + (compiled ? "start" : "dev") + " -- --hostname localhost --port 3188",
    cwd: process.cwd(),
    url,
    reuseExistingServer: false,
    env: {
      CONTACT_FORM_ALLOWED_ORIGINS: url, RESEND_API_KEY: "", CONTACT_EMAIL_TO: "",
      TREYDMARK_ANALYTICS: compiled ? "enabled" : "fixture",
      GA4_API_SECRET: "", TREYDMARK_LABS_RELEASE: "enabled",
    },
    timeout: 120_000,
  },
});
