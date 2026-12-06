#!/usr/bin/env node
/**
 * Checks every package would work once published: each file its source entries (and its command) reach by a relative
 * import is one `npm pack` would ship. A workspace links the whole folder, so a file left out of `files` only breaks
 * for someone who installed it.
 *
 *   node buildtools/check-packages.mjs
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { report, workspaceFolders } from './script.mjs'

const root = JSON.parse(readFileSync('package.json', 'utf8'))

/** A package's entries that are source, not a build: what `exports` and `bin` point at under `src/` or `bin/`. */
function sourceEntries(pkg) {
  const entries = []
  const collect = (value) => {
    if (typeof value === 'string') return void (/^\.\/(src|bin)\/[^*]+$/.test(value) && entries.push(value.slice(2)))
    for (const [condition, inner] of Object.entries(value ?? {})) if (condition !== 'source' && condition !== 'curlytail-source') collect(inner)
  }
  collect(pkg.exports)
  collect(pkg.bin)
  return entries
}

const isFile = (path) => existsSync(path) && statSync(path).isFile()

/** The file a relative import names: as written, with `.js` or `.ts`, or a folder's index. As written when there's none. */
function resolveImport(from, specifier) {
  const path = normalize(join(dirname(from), specifier))
  return [path, `${path}.js`, `${path}.ts`, join(path, 'index.js'), join(path, 'index.ts')].find(isFile) ?? path
}

const RELATIVE_IMPORT = /(?:from|import\(|new URL\()\s*['"](\.{1,2}\/[^'"]+)['"]/g

function reachable(entries) {
  const seen = new Set()
  const visit = (file) => {
    if (seen.has(file)) return
    seen.add(file)
    if (!isFile(file) || !/\.(m?js|ts|vue)$/.test(file)) return
    for (const [, specifier] of readFileSync(file, 'utf8').matchAll(RELATIVE_IMPORT)) visit(resolveImport(file, specifier))
  }
  entries.forEach(visit)
  return seen
}

function shippedFiles(folder) {
  const packed = execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  return new Set(JSON.parse(packed)[0].files.map((file) => file.path))
}

function missingFrom(folder) {
  const pkg = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
  const entries = sourceEntries(pkg)
  if (!pkg.files || !entries.length) return []
  const shipped = shippedFiles(folder)
  const within = (file) => file.slice(folder.length + 1)
  return [...reachable(entries.map((entry) => join(folder, entry)))].map(within).filter((file) => !shipped.has(file))
}

const problems = workspaceFolders().flatMap((folder) => {
  const missing = missingFrom(folder)
  return missing.length ? [`${folder}: needs, but wouldn't ship: ${missing.join(', ')}`] : []
})
report(problems, { failed: 'A package wouldn’t ship what its entries import', passed: `Every package ships what its entries import (${root.name}).` })
