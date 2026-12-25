import type { UserConfig } from 'vite-plus'

export const fmt = {
  singleQuote: true,
  semi: false,
  trailingComma: 'all',
  tabWidth: 2,
  printWidth: 150,
  ignorePatterns: ['**/dist/**', '**/node_modules/**', '**/test-results/**', '**/playwright-report/**'],
} satisfies UserConfig['fmt']
