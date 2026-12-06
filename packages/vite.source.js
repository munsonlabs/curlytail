import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/**
 * Vite aliases that run every package in `packages/` from its source, so tests and the example apps need no build.
 * Each alias comes from an entry's `source` (or an entry that's already a `./src/` path) in the package's `exports`.
 */

const PACKAGE_FOLDERS = ['.', 'modules', 'third-party']

/** @param {string} path */
const fromHere = (path) => fileURLToPath(new URL(path, import.meta.url))

/** @param {string} text */
const escapeForRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

/**
 * An entry's source, when it says (Curlytail's packages under `curlytail-source`, others' under `source`).
 * @param {string | { source?: string, 'curlytail-source'?: string }} entry @returns {string | undefined}
 */
function sourcePathOf(entry) {
  const path = typeof entry === 'string' ? entry : (entry?.['curlytail-source'] ?? entry?.source)
  return path?.startsWith('./src/') ? path : undefined
}

/** @returns {string[]} every folder here with a package.json, as a path from this file */
function packageFolders() {
  return PACKAGE_FOLDERS.filter((parent) => existsSync(fromHere(`./${parent}/`))).flatMap((parent) =>
    readdirSync(fromHere(`./${parent}/`), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(fromHere(`./${parent}/${entry.name}/package.json`)))
      .map((entry) => `./${parent}/${entry.name}`),
  )
}

/** @param {string} folder */
function aliasesOf(folder) {
  const { name, exports = {} } = JSON.parse(readFileSync(fromHere(`${folder}/package.json`), 'utf8'))
  return Object.entries(exports)
    .filter(([, entry]) => sourcePathOf(entry))
    .map(([entry, target]) => ({
      find: new RegExp(`^${escapeForRegExp(name + entry.slice(1))}$`),
      replacement: fromHere(`${folder}/${sourcePathOf(target).slice(2)}`),
    }))
}

export const packagesFromSource = packageFolders().flatMap(aliasesOf)
