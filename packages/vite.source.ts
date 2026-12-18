// Vite aliases that run every package in `packages/` from its source, so tests and the example apps need no build:
// each from an entry's `curlytail-source` (Curlytail's) or `source` (others'), or an entry already a `./src/` path.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

type Entry = string | { source?: string; 'curlytail-source'?: string }

const PACKAGE_FOLDERS = ['.', 'modules', 'third-party']

const escapeForRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

function sourcePathOf(entry: Entry): string | undefined {
  const path = typeof entry === 'string' ? entry : (entry?.['curlytail-source'] ?? entry?.source)
  return path?.startsWith('./src/') ? path : undefined
}

function aliasesOf(folder: string): { find: RegExp; replacement: string }[] {
  const { name, exports = {} }: { name: string; exports?: Record<string, Entry> } = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8'))
  return Object.entries(exports).flatMap(([entry, target]) => {
    const source = sourcePathOf(target)
    if (!source) return []
    return [{ find: new RegExp(`^${escapeForRegExp(name + entry.slice(1))}$`), replacement: `${folder}/${source.slice(2)}` }]
  })
}

/** The same for every package directly in `folder` (an example's `packages/`, say). */
export function sourceAliasesIn(folder: string): { find: RegExp; replacement: string }[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(folder, entry.name, 'package.json')))
    .flatMap((entry) => aliasesOf(join(folder, entry.name)))
}

// A file path, not a URL: a test's page (happy-dom) has a URL of its own, which reads a file: address as a web page's.
const here = dirname(fileURLToPath(import.meta.url))

export const packagesFromSource = PACKAGE_FOLDERS.flatMap((parent) => sourceAliasesIn(join(here, parent)))
