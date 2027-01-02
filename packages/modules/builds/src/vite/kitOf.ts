import vue from '@vitejs/plugin-vue'
import { createServer } from 'vite'
import type { Plugin } from 'vite'
import type { KitManifest } from '@curlytail/core'
import type { Resolving } from './resolving'

const READ_KIT = 'virtual:curlytail-kit'

function readingKit(entry: string): Plugin {
  const source = [
    `import app from ${JSON.stringify(entry)}`,
    `import { kitManifest } from '@curlytail/core/editing'`,
    'export const kit = app?.kit?.blocks ? kitManifest(app.kit) : undefined',
    'export const webviews = Object.fromEntries((app?.webviews ?? []).filter((webview) => webview?.kit?.blocks).map((webview) => [webview.id, kitManifest(webview.kit)]))',
  ].join('\n')
  return {
    name: 'curlytail:read-kit',
    resolveId: (id) => (id === READ_KIT ? `\0${READ_KIT}` : undefined),
    load: (id) => (id === `\0${READ_KIT}` ? source : undefined),
  }
}

// The studio entry run in Node as its build sees it, so `kit.json` is worked out from the kit (and each webview's), never kept by hand. A server
// of its own, not a runner: its blocks' styles are imported as they load, which only a server's CSS handles in Node.
export interface Kits {
  kit: KitManifest
  webviews: Record<string, KitManifest>
}

export async function kitOf({ root, entry, resolving }: { root: string; entry: string; resolving: Resolving }): Promise<Kits> {
  const server = await createServer({
    configFile: false,
    root,
    logLevel: 'silent',
    appType: 'custom',
    plugins: [vue(), readingKit(entry)],
    resolve: { alias: resolving.alias, conditions: resolving.conditions },
    ssr: { resolve: { conditions: resolving.serverConditions } },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  let read: Partial<Kits>
  try {
    read = (await server.ssrLoadModule(READ_KIT)) as Partial<Kits>
  } catch (error) {
    throw new Error(`The studio entry ${entry} couldn't be loaded: ${(error as Error).message}`)
  } finally {
    await server.close()
  }
  if (!read.kit) throw new Error(`The studio entry ${entry} exports no app with a kit: its default export is defineStudioEntry({ id, kit, … })`)
  return { kit: read.kit, webviews: read.webviews ?? {} }
}
