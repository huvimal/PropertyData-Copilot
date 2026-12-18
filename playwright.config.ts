import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4327', launchOptions: process.env.CHROME ? { executablePath: process.env.CHROME } : {} },
  webServer: { command: 'npx vite preview --port 4327 --strictPort', url: 'http://localhost:4327', reuseExistingServer: !process.env.CI },
})
