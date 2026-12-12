import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  workers: 3,
  fullyParallel: true,
  reporter: 'list',
  use: {
    actionTimeout: 5500,
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1360, height: 960 },
    launchOptions: { channel: process.env.ATELIER_BROWSER || 'chrome' },
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'npm run dev -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI
  }
})
