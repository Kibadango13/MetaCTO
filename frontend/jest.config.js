const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  testEnvironment: "jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testMatch: ["<rootDir>/src/__tests__/**/*.test.{ts,tsx}"],
  coverageDirectory: "coverage",
  collectCoverageFrom: [
    "src/redux/**/*.{ts,tsx}",
    "src/util/**/*.{ts,tsx}",
    "src/components/**/*.{ts,tsx}",
    "src/hooks/**/*.{ts,tsx}",
    "!src/**/*.types.ts",
    "!src/**/*.d.ts",
  ],
};

module.exports = createJestConfig(config);
