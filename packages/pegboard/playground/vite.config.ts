import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite-plus'
import base from '@munsonlabs/shipkit/vite/vue.config'

const source = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// Pegboard read from its source, so every change shows at once; every other package from its published build.
export default mergeConfig(base, {
  root: source('.'),
  base: '/',
  resolve: {
    alias: [
      { find: /^@curlytail\/pegboard$/, replacement: source('../src/index.ts') },
      { find: /^@curlytail\/pegboard\/(drag|docks|tour|devices|tree|json)$/, replacement: `${source('../src/features/')}$1/index.ts` },
    ],
  },
  server: { port: 5420, strictPort: true },
  // Its own folder, not the package's dist/, which is what's published.
  build: { outDir: 'dist', emptyOutDir: true },
})
