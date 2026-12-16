import vue from '@vitejs/plugin-vue'
import { createServer } from 'vite'
import type { InlineConfig, Plugin } from 'vite'

export interface Shared {
  key: string
  names: Map<string, string[]>
}

const SHARED = '\0shared:'

// Read through Vite, as the app's own config resolves Curlytail: a Vite config is loaded before any alias applies, so
// an import of `@curlytail/core/shared` here would need core built first.
export async function readShared(config: InlineConfig): Promise<Shared> {
  const server = await createServer({
    ...config,
    configFile: false,
    plugins: [vue()],
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const { SHARED_KEY, SHARED_MODULES } = await server.ssrLoadModule('@curlytail/core/shared')
    const names = new Map<string, string[]>()
    for (const id of SHARED_MODULES as string[]) names.set(id, Object.keys(id === 'vue' ? await import('vue') : await server.ssrLoadModule(id)))
    return { key: SHARED_KEY, names }
  } finally {
    await server.close()
  }
}

// Node gives a CommonJS module's namespace `default` and `module.exports` too: neither is a name to export.
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

const lookupOnThePage = (key: string, id: string, names: string[]) =>
  [
    `const shared = await globalThis[${JSON.stringify(key)}].load(${JSON.stringify(id)})`,
    `export const { ${names.filter((name) => name !== 'default' && IDENTIFIER.test(name)).join(', ')} } = shared`,
  ].join('\n')

export function sharedModules({ key, names }: Shared): Plugin {
  return {
    name: 'curlytail:shared-modules',
    enforce: 'pre',
    resolveId: (id) => (names.has(id) ? `${SHARED}${id}` : undefined),
    load: (id) => (id.startsWith(SHARED) ? lookupOnThePage(key, id.slice(SHARED.length), names.get(id.slice(SHARED.length)) ?? []) : undefined),
  }
}
