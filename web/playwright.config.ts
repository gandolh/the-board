import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  workers: 2,
  timeout: 30_000,
  reporter: "list",
  use: {
    baseURL: "http://localhost:5191",
    locale: "en-US",
    timezoneId: "UTC",
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: "npx vite --port 5191 --strictPort",
    url: "http://localhost:5191/brief-board/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
