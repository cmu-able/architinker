import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command:
        "pnpm --filter @architinker/learner preview --mode drivers-ed-preview --host 127.0.0.1 --port 4173 --strictPort",
      url: baseURL,
    },
    {
      command: "pnpm dev --host 127.0.0.1 --port 4174 --strictPort",
      url: "http://127.0.0.1:4174",
    },
    {
      command:
        "pnpm --filter @architinker/learner preview --host 127.0.0.1 --port 4175 --strictPort",
      url: "http://127.0.0.1:4175",
    },
  ],
});
