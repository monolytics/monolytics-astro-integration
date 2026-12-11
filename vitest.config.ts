import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['package/src/**/*.spec.ts'],
    coverage: {
      include: ['package/src/**/*.ts'],
      exclude: ['package/src/**/*.spec.ts'],
      thresholds: {
        lines: 100,
        branches: 100,
        functions: 100,
        statements: 100,
      },
    },
  },
});
