/* global process */
import { defineConfig } from '@playwright/test'

// Run with: npm run test:e2e   (backend on :5000 and "npm run dev" on :5173 must be running)
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.js',
  timeout: 30000,
  workers: 1, // one at a time: the tests share one user and the API has a rate limit
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_URL || 'http://localhost:5173',
    storageState: 'e2e/.auth/user.json',
    screenshot: 'only-on-failure',
  },
})
