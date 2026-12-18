#!/usr/bin/env node
// The command from its build once installed; in Curlytail's repo, which has its Vite config, from source through Vite,
// so a change runs with nothing built.
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

const at = (path) => fileURLToPath(new URL(path, import.meta.url))

async function fromSource() {
  const { createServer } = await import('vite')
  const { packagesFromSource } = await import(pathToFileURL(at('../../vite.source.ts')).href)
  const vite = await createServer({
    configFile: at('../vite.config.ts'),
    resolve: { alias: packagesFromSource },
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  return { ...(await vite.ssrLoadModule(at('../src/command/index.ts'))), close: () => vite.close() }
}

const fromBuild = async () => ({ ...(await import(pathToFileURL(at('../dist/command.mjs')).href)), close: async () => {} })

const command = existsSync(at('../vite.config.ts')) ? await fromSource() : await fromBuild()
process.exitCode = await command.run(process.argv.slice(2))
await command.close()
process.exit()
