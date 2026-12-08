import { defineConfig, devices } from "@playwright/test";

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
/**
 * The cleanup project DELETES data, so it must never run with a plain `npx playwright test`.
 * It is only added when "cleanup" is on the command line (npm run cleanup).
 * The flag goes into an env var because worker processes re-read this file without the CLI arguments.
 */
if (process.argv.some((arg) => arg.includes("cleanup"))) process.env.PW_CLEANUP = "1";
const cleanupProject = process.env.PW_CLEANUP
  ? [{ name: "cleanup", testDir: "./api/cleanup", timeout: 120_000 }]
  : [];

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000, // Salesforce pages are slow to render
  expect: { timeout: 15_000 },
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: "html",
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: "https://qav-dev-ed.develop.lightning.force.com",

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
  },

  /* Configure projects for major browsers */
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        storageState: "playwright/.auth/user.json",
      },
      dependencies: ["setup"],
    },
    /* Smoke tests: only the UI tests tagged @smoke */
    {
      name: "smoke",
      grep: /@smoke/,
      use: {
        ...devices["Desktop Chrome"],
        storageState: "playwright/.auth/user.json",
      },
      dependencies: ["setup"],
    },
    /* End-to-end tests: only the UI tests tagged @e2e */
    {
      name: "e2e",
      grep: /@e2e/,
      use: {
        ...devices["Desktop Chrome"],
        storageState: "playwright/.auth/user.json",
      },
      dependencies: ["setup"],
    },
    /* REST API tests: no browser, no UI login (token comes from the sf CLI) */
    {
      name: "api",
      testDir: "./api/tests",
      timeout: 30_000,
    },
    /* Deletes test data left in the org. Only added when asked for: npm run cleanup */
    ...cleanupProject,
    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
