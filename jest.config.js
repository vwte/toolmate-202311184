'use strict';

module.exports = {
  testEnvironment: 'node',
  collectCoverageFrom: ['src/**/*.js', '!src/server.js', '!src/db/mongo.js'],
  coverageReporters: ['lcov', 'text-summary'],
  coverageThreshold: { global: { lines: 80, branches: 70 } },
};
