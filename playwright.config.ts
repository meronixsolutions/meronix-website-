import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests run against a production build.
 * - Default: builds nothing; starts `pnpm start` on port 3100 (run `pnpm build` first).
 * - PLAYWRIGHT_BASE_URL: test an already running server or a preview deployment instead.
 * - PLAYWRIGHT_CHROME_PATH: use an installed Chrome instead of Playwright's bundled Chromium.
 */
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3100'
const executablePath = process.env.PLAYWRIGHT_CHROME_PATH

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure', ...(executablePath ? { launchOptions: { executablePath } } : {}) },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...(executablePath ? { launchOptions: { executablePath } } : {}) } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...(executablePath ? { launchOptions: { executablePath } } : {}) } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : { command: 'pnpm start -p 3100', url: baseURL, reuseExistingServer: true, timeout: 60_000 },
})
