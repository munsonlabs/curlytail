import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WORKSPACE_SOURCE } from '@munsonlabs/shipkit/vite/shared'
import { curlytailLibrary } from '../vite.lib.ts'
import pkg from './package.json' with { type: 'json' }

type Exported = string | { [condition: string]: Exported }

// A module's studio half, where its entry has one for each side.
const studioHalf = (exported: Exported): string | undefined =>
  typeof exported === 'string'
    ? undefined
    : typeof exported.default === 'object'
      ? studioHalf(exported.default)
      : (exported[WORKSPACE_SOURCE] as string)

const packagesIn = (folder: string): string[] =>
  existsSync(folder)
    ? readdirSync(folder, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && existsSync(join(folder, entry.name, 'package.json')))
        .map((entry) => join(folder, entry.name))
    : []

function sourcesOf(folder: string): [string, string][] {
  const { name, exports = {} }: { name: string; exports?: Record<string, Exported> } = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8'))
  return Object.entries(exports).flatMap(([entry, exported]) => {
    const source = studioHalf(exported)
    return source ? [[name + entry.slice(1), `${folder}/${source.slice(2)}`] as [string, string]] : []
  })
}

// Every entry of the repo's packages and the file it's read from.
const packages = fileURLToPath(new URL('..', import.meta.url))
const sourceFiles = Object.fromEntries([packages, join(packages, 'modules')].flatMap(packagesIn).flatMap(sourcesOf))

/** `./bundle/modules/ai/studio.ts` → `modules/ai/studio`, as the export that names it is built to `./dist/modules/ai/studio.mjs`. */
function entriesOf(exported: Exported, entries: Record<string, string> = {}): Record<string, string> {
  if (typeof exported === 'string') return entries
  const source = exported[WORKSPACE_SOURCE]
  if (typeof source === 'string' && typeof exported.import === 'string') entries[exported.import.replace(/^\.\/dist\/|\.mjs$/g, '')] = source
  else Object.values(exported).forEach((inner) => entriesOf(inner, entries))
  return entries
}

const peers = Object.keys(pkg.peerDependencies)
const isPeer = (id: string) => peers.some((name) => id === name || id.startsWith(`${name}/`))

// The repo's own packages but its peers are carried in, each read from its source whether or not it's been built;
// whatever comes from npm is the app's to install, a peer or a dependency, never carried.
const carried = Object.fromEntries(Object.entries(sourceFiles).filter(([specifier]) => !isPeer(specifier)))
const isBare = (id: string) => !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('\0')
const fromNpm = (id: string) => isBare(id) && !(id in carried)
const carriedFromSource = { name: 'studio:carried-from-source', enforce: 'pre' as const, resolveId: (id: string) => carried[id] ?? null }

// TypeScript writes no types for a file it found in node_modules, so it's pointed at each carried package's source too.
const carriedTypes = Object.fromEntries(Object.entries(carried).map(([specifier, file]) => [specifier, [file]]))

const library = curlytailLibrary(entriesOf(pkg.exports))
// Shipkit's, as its config writes them.
const basePlugins = library.pack.plugins as unknown[]
const baseDts = library.pack.dts as { compilerOptions?: object }

export default {
  ...library,
  pack: {
    ...library.pack,
    plugins: [carriedFromSource, ...basePlugins],
    deps: { ...library.pack.deps, neverBundle: fromNpm },
    // Each chunk imports its own styles, so a module an app leaves out, or a page not yet opened, brings none.
    css: { ...library.pack.css, splitting: true, inject: true },
    // Its imports resolved as TypeScript resolves them, to each carried package's source: Oxc's, the default, takes a
    // built package's `dist/*.d.mts` first, which that package's own build, run alongside by `vp run -r`, may be clearing.
    dts: { ...baseDts, resolver: 'tsc' as const, compilerOptions: { ...baseDts.compilerOptions, paths: carriedTypes } },
  },
}
