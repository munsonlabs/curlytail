// Vite aliases that run every package in `packages/` from its source, so tests and the example apps need no build:
// each from an entry's `curlytail-source`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'
import type { Alias } from 'vite'

type Entry = { 'curlytail-source'?: string; node?: Entry; default?: Entry }

// Which half of a module's entry (`node`, its server half; `default`, its studio half) a side reads.
type Side = 'studio' | 'server'

const PACKAGE_FOLDERS = ['.', 'modules']

export const escapeForRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

function sourcePathOf(entry: Entry, side: Side): string | undefined {
  if (typeof entry.default === 'object') return sourcePathOf((side === 'server' && entry.node) || entry.default, side)
  return entry['curlytail-source']
}

/** `@curlytail/core/editing` and the file it's read from, for each entry of the package in `folder`. */
function sourcesOf(folder: string, side: Side): [string, string][] {
  const { name, exports = {} }: { name: string; exports?: Record<string, Entry> } = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8'))
  return Object.entries(exports).flatMap(([entry, target]) => {
    const source = sourcePathOf(target, side)
    return source ? [[name + entry.slice(1), `${folder}/${source.slice(2)}`] as [string, string]] : []
  })
}

function packagesIn(folder: string): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(folder, entry.name, 'package.json')))
    .map((entry) => join(folder, entry.name))
}

const aliasOf = ([specifier, file]: [string, string]) => ({ find: new RegExp(`^${escapeForRegExp(specifier)}$`), replacement: file })

/** The same for every package directly in `folder` (an example's `packages/`, say). */
export function sourceAliasesIn(folder: string, side: Side = 'studio'): { find: RegExp; replacement: string }[] {
  return packagesIn(folder).flatMap((pkg) => sourcesOf(pkg, side).map(aliasOf))
}

// A file path, not a URL: a test's page (happy-dom) has a URL of its own, which reads a file: address as a web page's.
const here = dirname(fileURLToPath(import.meta.url))

const folders = PACKAGE_FOLDERS.map((parent) => join(here, parent))

/** Every entry of the repo's packages and the file it's read from, a module's studio half for its entry. */
export const sourceFiles: Record<string, string> = Object.fromEntries(folders.flatMap(packagesIn).flatMap((pkg) => sourcesOf(pkg, 'studio')))

export const packagesFromSource = folders.flatMap((folder) => sourceAliasesIn(folder))

/** The same, with an entry that has a half for each side read as the server's: an API's, the modules' server parts. */
export const serverPackagesFromSource = folders.flatMap((folder) => sourceAliasesIn(folder, 'server'))

/**
 * An entry's module read from source, for a config: Node reads a config's imports from each package's build, which
 * may not be there yet. `alias` reads the example's own packages too.
 */
export async function importFromSource<Module>(specifier: string, alias: Alias[] = packagesFromSource): Promise<Module> {
  const { module } = await runnerImport<Module>(specifier, { configFile: false, logLevel: 'silent', resolve: { alias } })
  return module
}
