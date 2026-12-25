import { defineConfig, devices } from '@playwright/test';
import { getEnvironment } from './src/config/environment';

const environment = getEnvironment();

console.log(`Running test against: '${environment.name}' environment.`);
console.log(`UI Base URL: '${environment.baseURL}'`);
console.log(`API Base URL: '${environment.apiBaseURL}'`);

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,

  /* Fail CI if a test passes only after a retry */
  failOnFlakyTests: !!process.env.CI,

  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 2 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['list'],
    ['html', { 
      outputFolder: 'playwright-report',
      open: 'never'
    }],
    ['allure-playwright', {
      resultsDir: 'allure-results',
      detail:false,
      reportMatchers:true,
      environmentInfo: {
        Environment: environment.name
      }
    }],
    ['./src/reporters/ExecutionMetricsReporter.ts']
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: environment.baseURL,

    /* Take screnshot upon failure */
    screenshot: 'only-on-failure',

    /* Retain video only on failure */
    video: 'retain-on-failure',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'retain-on-failure'
    //trace: 'retain-on-failure'
  },

  /* Configure projects for major browsers */
  projects: [
	{ name: 'api', 
	  testDir: './tests/api', 
	  use: { baseURL: environment.apiBaseURL } },
    {
      name: 'chromium',
	  testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
	  testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
	  testDir: './tests/ui',
      use: { ...devices['Desktop Safari'] },
    },
  ]
});
