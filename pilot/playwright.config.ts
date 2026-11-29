import { defineConfig } from '@playwright/test';
import { pilotOrigin } from './src/configuration/pilot.js';

const runId = process.env['PILOT_RUN_ID'];
if (!runId || !/^[a-zA-Z0-9-]{1,64}$/.test(runId)) {
  throw new Error('Set PILOT_RUN_ID to a unique safe run identifier.');
}
const output = `artifacts/${runId}`;

export default defineConfig({
  testDir: './tests/ui',
  fullyParallel: false,
  forbidOnly: true,
  workers: 1,
  retries: 0,
  timeout: 15_000,
  globalTimeout: 120_000,
  expect: { timeout: 3_000 },
  outputDir: `${output}/test-results`,
  reporter: [
    ['line'],
    ['json', { outputFile: `${output}/results.json` }],
    ['allure-playwright', { resultsDir: `${output}/allure-results`, detail: false }],
  ],
  use: {
    baseURL: pilotOrigin,
    browserName: 'chromium',
    headless: true,
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
  },
  webServer: {
    command: 'node app/server.mjs',
    url: pilotOrigin,
    reuseExistingServer: false,
    timeout: 10_000,
  },
});
