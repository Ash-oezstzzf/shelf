import { defineConfig, devices } from '@playwright/test';

// End-to-end and accessibility tests run against the production build. Build first: npx ng build
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4350',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'mobile',
      // Locally, use the installed Edge so no browser download is needed; CI installs Chromium.
      // A fixed locale, so 'Match my device' resolves to English in the tests.
      use: { ...devices['Pixel 7'], locale: 'en-US', ...(process.env['CI'] ? {} : { channel: 'msedge' }) },
    },
  ],
  webServer: {
    command: 'node scripts/serve-dist.mjs dist/shelf/browser 4350',
    url: 'http://127.0.0.1:4350',
    reuseExistingServer: !process.env['CI'],
  },
});
