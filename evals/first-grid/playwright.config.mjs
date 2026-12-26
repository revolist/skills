import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4198';
export default defineConfig({
  outputDir: './results',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command:
      'node ../node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4198 --strictPort',
    url: baseURL,
  },
});
