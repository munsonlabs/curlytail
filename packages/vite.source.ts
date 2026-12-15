// Vite aliases that run every package in `packages/` from its source, so tests and the example apps need no build:
// each from an entry's `curlytail-source` (Curlytail's) or `source` (others'), or an entry already a `./src/` path.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

type Entry = string | { source?: string; 'curlytail-source'?: string }

const PACKAGE_FOLDERS = ['.', 'modules', 'third-party']

const fromHere = (path: string) => fileURLToPath(new URL(path, import.meta.url))

const escapeForRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

function sourcePathOf(entry: Entry): string | undefined {
  const path = typeof entry === 'string' ? entry : (entry?.['curlytail-source'] ?? entry?.source)
  return path?.startsWith('./src/') ? path : undefined
}

/** Every folder here with a package.json, as a path from this file. */
function packageFolders(): string[] {
  return PACKAGE_FOLDERS.filter((parent) => existsSync(fromHere(`./${parent}/`))).flatMap((parent) =>
    readdirSync(fromHere(`./${parent}/`), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(fromHere(`./${parent}/${entry.name}/package.json`)))
      .map((entry) => `./${parent}/${entry.name}`),
  )
}

function aliasesOf(folder: string): { find: RegExp; replacement: string }[] {
  const { name, exports = {} }: { name: string; exports?: Record<string, Entry> } = JSON.parse(
    readFileSync(fromHere(`${folder}/package.json`), 'utf8'),
  )
  return Object.entries(exports).flatMap(([entry, target]) => {
    const source = sourcePathOf(target)
    if (!source) return []
    return [{ find: new RegExp(`^${escapeForRegExp(name + entry.slice(1))}$`), replacement: fromHere(`${folder}/${source.slice(2)}`) }]
  })
}

export const packagesFromSource = packageFolders().flatMap(aliasesOf)
