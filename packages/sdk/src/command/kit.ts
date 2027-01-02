import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Kit } from '@curlytail/core'
import { Mistyped } from './mistyped'

interface Where {
  cwd: string
  kit?: string
  config?: string
}

export interface LoadedKit {
  kit: Kit
  samples: unknown[]
}

// Where a kit is when the command isn't told, and the app's config names no studio entry.
const KIT_PLACES = ['src/kit.ts', 'src/kit/index.ts', 'src/studio.ts', 'src/kit.js', 'src/kit/index.js', 'src/studio.js']

// A package's own conditions first, so a kit's package in a workspace is read from its source.
const ENTRY_CONDITIONS = ['workspace-source', 'source', 'import', 'default']

type Exported = string | null | { [condition: string]: Exported }

function exportedFile(exported: Exported | undefined): string | undefined {
  if (typeof exported === 'string' || !exported) return exported ?? undefined
  for (const condition of ENTRY_CONDITIONS) {
    const file = exportedFile(exported[condition])
    if (file) return file
  }
}

// Run in a kit's own package, its entry: what its package.json exports as `.`.
function packageEntry(cwd: string): string | undefined {
  const manifest = join(cwd, 'package.json')
  if (!existsSync(manifest)) return undefined
  let exports: Exported | Record<string, Exported> | undefined
  try {
    ;({ exports } = JSON.parse(readFileSync(manifest, 'utf8')))
  } catch {
    throw new Mistyped(`${manifest} isn't JSON, so the kit it names can't be found.`)
  }
  const entry = typeof exports === 'object' && exports && '.' in exports ? exports['.'] : exports
  const file = exportedFile(entry as Exported | undefined)
  return file && resolve(cwd, file)
}

const notInAnApp = (why: string) => `This command reads your app's kit, so run it in your app's folder (or give --kit and --config): ${why}.`

type Vite = typeof import('vite')

// The app's own Vite, not one of the command's, so its plugins and aliases are the ones it builds with.
async function appVite(cwd: string): Promise<Vite> {
  try {
    return await import(pathToFileURL(createRequire(join(cwd, 'package.json')).resolve('vite')).href)
  } catch {
    throw new Mistyped(notInAnApp("Vite isn't installed here"))
  }
}

interface NamesEntry {
  api?: { studioEntry?: () => string }
}

const isKit = (value: unknown): value is Kit =>
  typeof (value as Kit | undefined)?.blocks === 'object' && typeof (value as Kit | undefined)?.sources === 'object'

// A module exporting `kit` (and `samples`), a kit as its default, or an app's studio entry: `defineStudioEntry({ kit, samples })`.
function kitIn(loaded: Record<string, any>, path: string): LoadedKit {
  const app = loaded.default
  const kit = [loaded.kit, app?.kit, app].find(isKit)
  if (!kit)
    throw new Mistyped(`${path} has no kit: export one as \`kit\` or as the default, or an app's studio entry, defineStudioEntry({ kit, … }).`)
  return { kit, samples: loaded.samples ?? app?.samples ?? [] }
}

// The kit, loaded through the app's own Vite config as the app loads it, so a `.vue` block and the app's aliases
// resolve: `--kit`, else the studio entry the app's `curlytail()` names, else the first of `KIT_PLACES` there is, else
// the entry of the package it's run in, a kit's own.
export async function withKit<Answer>({ cwd, kit, config }: Where, use: (loaded: LoadedKit) => Answer | Promise<Answer>): Promise<Answer> {
  const configFile = config && resolve(cwd, config)
  if (configFile && !existsSync(configFile)) throw new Mistyped(notInAnApp(`there's no config at ${config}`))
  const vite = await appVite(cwd)
  const server = await vite.createServer({
    root: cwd,
    configFile,
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const named = server.config.plugins.map((plugin) => (plugin as NamesEntry).api?.studioEntry?.()).find(Boolean)
    const path = kit ? resolve(cwd, kit) : (named ?? KIT_PLACES.map((place) => resolve(cwd, place)).find(existsSync) ?? packageEntry(cwd))
    if (!path || !existsSync(path)) throw new Mistyped(notInAnApp(`there's no kit at ${kit ?? KIT_PLACES[0]}`))
    const loaded = await server.ssrLoadModule(path).catch((error: Error) => {
      throw new Mistyped(`${path} didn't load: ${error.message}`)
    })
    return await use(kitIn(loaded, path))
  } finally {
    await server.close()
  }
}
