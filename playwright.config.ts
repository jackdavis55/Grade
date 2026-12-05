import { defineConfig, devices } from "@playwright/test";

const origin = "http://127.0.0.1:3105";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: origin, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3105",
    url: origin,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  }
});
