import { defineConfig } from '@playwright/test';

const API_KEY = 'e2e-only-key-that-is-at-least-32-characters';

export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  use: { baseURL: 'http://localhost:3100' },
  webServer: [
    {
      command: 'node api/scripts/e2e-server.js',
      url: 'http://localhost:4100/health',
      env: { PORT: '4100', API_KEY },
      timeout: 120_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
    },
    {
      // Its own build folder, so the test number never ends up in a real build.
      command: 'pnpm --filter web exec next build && pnpm --filter web exec next start --port 3100',
      url: 'http://localhost:3100',
      env: {
        NEXT_DIST_DIR: '.next-e2e',
        NEXT_PUBLIC_WHATSAPP_NUMBER: '94000000000',
        NEXT_PUBLIC_GA_ID: 'G-E2ETEST',
        API_URL: 'http://localhost:4100',
        API_KEY,
      },
      timeout: 240_000,
    },
  ],
});
