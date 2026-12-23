import { defineConfig, devices } from '@playwright/test'
import type { Options } from './tests/e2e/test'

export default defineConfig<Options>({
  testDir: './tests/e2e',
  outputDir: './test-results',
  globalSetup: './tests/e2e/avant.ts',
  forbidOnly: Boolean(process.env.CI),
  // Chaque test a son serveur et sa base : ils tournent tous en même temps.
  fullyParallel: true,
  workers: process.env.CI ? 2 : 10,
  timeout: 15_000,
  expect: { timeout: 5_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 900 },
    locale: 'fr-FR',
    timezoneId: 'Asia/Taipei',
    trace: 'retain-on-failure',
  },
})
