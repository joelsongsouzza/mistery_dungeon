import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

// Chromium já instalado nesta máquina; em outras, vale o do Playwright.
const CHROMIUM = '/opt/pw-browsers/chromium';

export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {},
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
  },
});
