import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);
/** Set to a deployed URL (e.g. https://hoshiyar.vercel.app) to smoke-test production instead of a local build. */
const REMOTE = process.env.PLAYWRIGHT_BASE_URL;

/**
 * End-to-end tests against the production build. Locally they use the installed Google Chrome
 * (no browser download); CI installs Playwright's Chromium.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: REMOTE ?? `http://127.0.0.1:${PORT}`,
    channel: process.env.CI ? undefined : "chrome",
    trace: "retain-on-failure",
    locale: "en-IN",
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" } },
  ],
  webServer: REMOTE
    ? undefined
    : {
        command: `PORT=${PORT} npm start`,
        url: `http://127.0.0.1:${PORT}/api/v1/health`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
