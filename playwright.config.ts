import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true } },
    { name: 'mobile', use: { ...devices['Pixel 5'] } },
    { name: 'firefox', testMatch: /(?:responsive-sweep|cross-browser-interactions|creative-index)\.spec\.ts/, use: { browserName: 'firefox', viewport: { width: 1280, height: 900 }, launchOptions: { executablePath: undefined } } },
    { name: 'webkit', testMatch: /(?:responsive-sweep|cross-browser-interactions|creative-index)\.spec\.ts/, use: { browserName: 'webkit', viewport: { width: 1280, height: 900 }, launchOptions: { executablePath: undefined } } },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4321',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
