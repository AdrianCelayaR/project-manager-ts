import config from "./jest.config.js";

/** @type {import('jest').Config} */
const integrationConfig = {
  ...config,
  testEnvironment: "node",
  testMatch: ["<rootDir>/tests/integration/**/*.integration.ts"],
  setupFiles: [],
  setupFilesAfterEnv: [],
  testTimeout: 90000,
};

export default integrationConfig;
