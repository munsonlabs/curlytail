import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// The kit holds Curlytail's .vue blocks, which Node can't import: Vite compiles them, as it does for the page.
const server = await createServer({
  configFile: here('./vite.config.ts'),
  root: here('.'),
  appType: 'custom',
  logLevel: 'warn',
  optimizeDeps: { noDiscovery: true, entries: [] },
  server: { middlewareMode: true, hmr: false },
})
try {
  await server.ssrLoadModule(here('./publish.ts'))
} finally {
  await server.close()
}
