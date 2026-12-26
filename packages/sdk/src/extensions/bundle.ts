import { isRecord } from '@curlytail/core/definitions'
import { EXTENSION_MANIFEST, extensionFileType, manifestOf, MAX_EXTENSION_BYTES } from '@curlytail/core/extensions'
import type { ExtensionManifest } from '@curlytail/core/extensions'

export const MOST_EXTENSION_FILES = 200

// Each file's path, and its bytes.
export type ExtensionFiles = Record<string, Uint8Array>

export interface ExtensionBundle {
  files: ExtensionFiles
  manifest: ExtensionManifest
  size: number
}

export type BundleFound = { bundle: ExtensionBundle; problem?: undefined } | { bundle?: undefined; problem: string }

export const EXTENSION_TOO_BIG = `An extension is at most ${MAX_EXTENSION_BYTES / 1024 / 1024} MB unpacked: a few blocks, not an app`
export const EXTENSION_TOO_MANY = `An extension has at most ${MOST_EXTENSION_FILES} files`

const ENTRY_NAMES = ['index.js', 'index.mjs']

// A zip of the folder itself (`dist/`) has every file in it, however deep.
function unwrapped(files: ExtensionFiles): ExtensionFiles {
  let paths = Object.keys(files)
  let prefix = ''
  for (;;) {
    const first = paths[0]?.split('/')[0]
    if (!first || !paths.every((path) => path.startsWith(`${first}/`))) break
    prefix += `${first}/`
    paths = paths.map((path) => path.slice(first.length + 1))
  }
  return Object.fromEntries(Object.entries(files).map(([path, bytes]) => [path.slice(prefix.length), bytes]))
}

function jsonOf(bytes: Uint8Array | undefined): unknown {
  if (!bytes) return undefined
  try {
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return undefined
  }
}

interface PackageJson {
  module?: unknown
  main?: unknown
  exports?: unknown
}

type Exported = string | { import?: unknown; default?: unknown }

function packageEntry(files: ExtensionFiles): string | undefined {
  const found = (jsonOf(files['package.json']) ?? {}) as PackageJson
  const exported = (found.exports as Record<string, Exported> | undefined)?.['.'] ?? (found.exports as Exported | undefined)
  const own = typeof exported === 'string' ? exported : (exported?.import ?? exported?.default)
  const named = [found.module, own, found.main].find((each): each is string => typeof each === 'string')
  return named?.replace(/^\.\//, '')
}

const isScript = (path: string): boolean => /\.m?js$/.test(path)

function entryOf(files: ExtensionFiles, own: ExtensionManifest | undefined): string | BundleFound {
  const tops = Object.keys(files).filter((path) => !path.includes('/') && isScript(path))
  const entry = own?.entry ?? packageEntry(files) ?? ENTRY_NAMES.find((name) => files[name]) ?? (tops.length === 1 ? tops[0] : undefined)
  if (entry && files[entry]) return entry
  return {
    problem:
      tops.length > 1
        ? `Which of ${tops.join(', ')} is its module? Name it index.js, or say in its package.json ("module")`
        : "There's no module in it: zip the build's files, its .js among them",
  }
}

const sizeOf = (files: ExtensionFiles): number => Object.values(files).reduce((sum, bytes) => sum + bytes.length, 0)

function sizeProblem(files: ExtensionFiles): string | undefined {
  if (Object.keys(files).length > MOST_EXTENSION_FILES) return EXTENSION_TOO_MANY
  if (sizeOf(files) > MAX_EXTENSION_BYTES) return EXTENSION_TOO_BIG
  return undefined
}

export function extensionBundle(given: ExtensionFiles): BundleFound {
  const all = unwrapped(given)
  const own = manifestOf(jsonOf(all[EXTENSION_MANIFEST]))
  const entry = entryOf(all, own)
  if (typeof entry !== 'string') return entry
  const files = Object.fromEntries(Object.entries(all).filter(([path]) => path !== EXTENSION_MANIFEST && extensionFileType(path)))
  if (!files[entry]) return { problem: `Its module, ${entry}, can't be served: its name or its folders have odd characters` }
  const problem = sizeProblem(files)
  if (problem) return { problem }
  const styles = own?.styles.length
    ? own.styles
    : Object.keys(files)
        .filter((path) => path.endsWith('.css'))
        .sort()
  return { bundle: { files, manifest: { entry, styles: styles.filter((path) => files[path]) }, size: sizeOf(files) } }
}

// Checked again as it's sent to be kept: anything can send it.
export function bundleProblem(files: unknown, manifest: unknown): string | undefined {
  if (!isRecord(files)) return 'Expected its files, { path: bytes }'
  const paths = Object.keys(files)
  if (!paths.length) return 'There are no files in it'
  const odd = paths.find((path) => !extensionFileType(path) || path === EXTENSION_MANIFEST)
  if (odd) return `${odd} isn't a file an extension can have`
  if (Object.values(files).some((bytes) => !(bytes instanceof Uint8Array))) return 'Expected its files, { path: bytes }'
  const problem = sizeProblem(files as ExtensionFiles)
  if (problem) return problem
  const kept = manifestOf(manifest)
  const has = (path: string) => Object.hasOwn(files, path)
  if (!kept || !has(kept.entry)) return 'Its manifest names no module among its files'
  const named = (manifest as { styles?: unknown }).styles
  if (kept.styles.length !== (Array.isArray(named) ? named.length : 0) || !kept.styles.every(has)) return "Its manifest names a stylesheet it hasn't"
  return undefined
}
