import { createServer } from 'vite'
import type { InlineConfig, Plugin } from 'vite'
// From its source, as every package in this repo is run: Node loads a Vite config, and reads no `curlytail-source`.
import { SHARED_KEY, SHARED_MODULES } from '../../../../../packages/core/src/sharedModules.ts'

const SHARED = '\0shared:'

async function namesOf(config: InlineConfig): Promise<Map<string, string[]>> {
  const server = await createServer({
    ...config,
    configFile: false,
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const names = new Map<string, string[]>()
    for (const id of SHARED_MODULES) names.set(id, Object.keys(id === 'vue' ? await import('vue') : await server.ssrLoadModule(id)))
    return names
  } finally {
    await server.close()
  }
}

// Node gives a CommonJS module's namespace `default` and `module.exports` too: neither is a name to export.
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

const lookupOnThePage = (id: string, names: string[]) =>
  [
    `const shared = await globalThis[${JSON.stringify(SHARED_KEY)}].load(${JSON.stringify(id)})`,
    `export const { ${names.filter((name) => name !== 'default' && IDENTIFIER.test(name)).join(', ')} } = shared`,
  ].join('\n')

export function sharedModules(config: InlineConfig): Plugin {
  let names = new Map<string, string[]>()
  return {
    name: 'stories:shared-modules',
    enforce: 'pre',
    async buildStart() {
      names = await namesOf(config)
    },
    resolveId: (id) => ((SHARED_MODULES as readonly string[]).includes(id) ? `${SHARED}${id}` : undefined),
    load: (id) => (id.startsWith(SHARED) ? lookupOnThePage(id.slice(SHARED.length), names.get(id.slice(SHARED.length)) ?? []) : undefined),
  }
}
