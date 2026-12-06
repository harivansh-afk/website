import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: "http://127.0.0.1:47811",
    viewport: { width: 1400, height: 900 },
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "vite preview --host 127.0.0.1 --port 47811 --strictPort",
    url: "http://127.0.0.1:47811/developer/",
    reuseExistingServer: true,
  },
});
