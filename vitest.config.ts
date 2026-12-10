import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'node', include: ['apps/**/*.test.ts', 'packages/**/*.test.ts'], exclude: ['**/*.integration.test.ts'] } },
      { tsconfig: 'tsconfig.vitest.json', oxc: { jsx: { runtime: 'automatic' } }, test: { name: 'web', include: ['apps/web/**/*.test.tsx'], environment: 'jsdom' } },
    ],
  },
});
