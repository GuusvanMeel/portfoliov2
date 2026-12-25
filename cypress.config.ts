import { defineConfig } from "cypress";
import fs from "fs";
import path from "path";
import codeCoverageTask from "@cypress/code-coverage/task";
import { loadLocalTestEnvFile, readTestEnvironment } from "./lib/testEnvironment";
import { refuseWhilePipelineRuns } from "./scripts/pipelineGuard";
import { resetTestDatabase, resetTestProjects } from "./scripts/resetTestDatabase";

// Tests only ever use the separate test database. Locally the settings come from
// .env.test.local; in CI they are secrets. readTestEnvironment() refuses to start when anything
// is missing or points at the live database.
loadLocalTestEnvFile();

const metricsDir = "cypress/results";
const metricsFile = path.join(metricsDir, "metrics.md");

export default defineConfig({
  allowCypressEnv: true,
  video: true,
  screenshotOnRunFailure: true,
  // No automatic retries: a flaky test must fail visibly.
  retries: { runMode: 0, openMode: 0 },

  e2e: {
    baseUrl: "http://localhost:3000",

    setupNodeEvents(on, config) {
      const testEnvironment = readTestEnvironment();
      codeCoverageTask(on, config);
      let usersAreReady = false;

      fs.mkdirSync(metricsDir, { recursive: true });

      // Reset metrics file at the start of every Cypress run
      fs.writeFileSync(metricsFile, "| Flow | Time |\n|---|---:|\n");

      on("task", {
        async resetTestDatabase() {
          await refuseWhilePipelineRuns();
          // Checking the users signs in, and Supabase allows about 30 sign-ins in five minutes.
          // No test changes the users, so once per run is enough.
          if (usersAreReady) return resetTestProjects();

          const result = await resetTestDatabase();
          usersAreReady = true;
          return result.projects;
        },
        logMetric({ name, ms }) {
          fs.appendFileSync(metricsFile, `| ${name} | ${ms} ms |\n`);
          return null;
        },
      });

      // What every visitor of the site gets as well: to check what the database gives away.
      config.env.TEST_DATABASE_URL = testEnvironment.supabaseUrl;
      config.env.TEST_DATABASE_KEY = testEnvironment.anonKey;
      config.env.TEST_ADMIN_EMAIL = testEnvironment.adminEmail;
      config.env.TEST_ADMIN_PASSWORD = testEnvironment.adminPassword;
      config.env.TEST_USER_EMAIL = testEnvironment.userEmail;
      config.env.TEST_USER_PASSWORD = testEnvironment.userPassword;

      return config;
    },
  },
});
