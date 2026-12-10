import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import globals from 'globals';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['**/*.{ts,tsx,js,mjs,cjs}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    settings: { next: { rootDir: 'apps/web' } },
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  globalIgnores(['**/dist/**', '**/.next/**', '**/node_modules/**', '**/coverage/**', 'next-env.d.ts']),
]);
