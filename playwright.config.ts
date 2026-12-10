import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './apps/web/e2e',
  use: { baseURL: 'http://localhost:3000', ...(process.env.PLAYWRIGHT_CHANNEL === 'chrome' ? { channel: 'chrome' as const } : {}) },
  webServer: { command: 'npm run build -w @starter/shared && npm run dev:web', url: 'http://localhost:3000/login', reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
