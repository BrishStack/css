import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Two projects: node runs under `npm test`; browser runs real Chromium, Firefox and
// WebKit under `npm run test:browser` (once: `npx playwright install chromium firefox webkit`).
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      // Just below the measured values (98.65 / 96.31 / 100 / 99.84): a change that drops
      // coverage fails `npm run coverage`.
      thresholds: { statements: 98, branches: 95, functions: 99, lines: 98.5 },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          include: ['test/**/*.test.ts'],
          exclude: ['test/browser/**'],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['test/browser/**/*.test.ts'],
          globalSetup: ['test/parity/setup.ts'],
          // Shared self-hosted CI runners: the slowest parity test took 20.6 s in a full run (Chromium, before: second half), so leave room.
          testTimeout: 180_000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }, { browser: 'firefox' }, { browser: 'webkit' }],
          },
        },
      },
    ],
  },
});
