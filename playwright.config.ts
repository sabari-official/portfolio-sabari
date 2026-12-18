import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:3099",
    headless: true,
    launchOptions: {
      executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    },
  },
  webServer: {
    command: "npx next start -p 3099 -H 127.0.0.1",
    url: "http://127.0.0.1:3099",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      ENABLE_STUDIO: "true",
      DISABLE_AUTO_GIT_PUSH: "true",
    },
  },
});
