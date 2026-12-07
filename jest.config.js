/** @type {import('jest').Config} */
const config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  setupFiles: ["<rootDir>/tests/env.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  transform: {
    "^.+\\.(ts|tsx)$": [
      "babel-jest",
      {
        presets: [
          ["@babel/preset-env", { targets: { node: "current" } }],
          ["@babel/preset-react", { runtime: "automatic" }],
          "@babel/preset-typescript",
        ],
      },
    ],
  },
  testMatch: ["<rootDir>/tests/**/*.test.{ts,tsx}"],
  modulePathIgnorePatterns: ["<rootDir>/.next/"],
  coverageDirectory: "coverage",
  coverageThreshold: {
    global: {
      branches: 32,
      functions: 40,
      lines: 40,
      statements: 40,
    },
  },
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/**/index.ts",
  ],
};

module.exports = config;
