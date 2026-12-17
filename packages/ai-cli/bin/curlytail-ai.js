#!/usr/bin/env node
// The command from its source, through Vite, so a change runs with nothing built.
import { fileURLToPath } from 'node:url'

const at = (path) => fileURLToPath(new URL(path, import.meta.url))

async function fromSource() {
  const { createServer } = await import('vite')
  const vite = await createServer({
    configFile: at('../vite.config.ts'),
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  return { ...(await vite.ssrLoadModule(at('../src/cli.ts'))), close: () => vite.close() }
}

const cli = await fromSource()
process.exitCode = await cli.run(process.argv.slice(2))
await cli.close()
process.exit()
