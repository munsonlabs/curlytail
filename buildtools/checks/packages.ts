#!/usr/bin/env node
// Every file a package's source entries reach by a relative import is one `npm pack` would ship. A workspace links the
// whole folder, so a file left out of `files` only breaks for someone who installed it.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { report, workspaceFolders } from '../script.ts'

interface PackageJson {
  name: string
  files?: string[]
  exports?: unknown
  bin?: unknown
}

const root: PackageJson = JSON.parse(readFileSync('package.json', 'utf8'))

/** What `exports` and `bin` point at under `src/` or `bin/`. */
function sourceEntries(pkg: PackageJson): string[] {
  const entries: string[] = []
  const collect = (value: unknown): void => {
    if (typeof value === 'string') {
      if (/^\.\/(src|bin)\/[^*]+$/.test(value)) entries.push(value.slice(2))
      return
    }
    for (const [condition, inner] of Object.entries(value ?? {})) if (condition !== 'source' && condition !== 'curlytail-source') collect(inner)
  }
  collect(pkg.exports)
  collect(pkg.bin)
  return entries
}

const isFile = (path: string) => existsSync(path) && statSync(path).isFile()

/** As written, with `.js` or `.ts`, or a folder's index; as written when there's none. */
function resolveImport(from: string, specifier: string): string {
  const path = normalize(join(dirname(from), specifier))
  return [path, `${path}.js`, `${path}.ts`, join(path, 'index.js'), join(path, 'index.ts')].find(isFile) ?? path
}

const RELATIVE_IMPORT = /(?:from|import\(|new URL\()\s*['"](\.{1,2}\/[^'"]+)['"]/g

function reachable(entries: string[]): Set<string> {
  const seen = new Set<string>()
  const visit = (file: string): void => {
    if (seen.has(file)) return
    seen.add(file)
    if (!isFile(file) || !/\.(m?js|ts|vue)$/.test(file)) return
    for (const [, specifier] of readFileSync(file, 'utf8').matchAll(RELATIVE_IMPORT)) visit(resolveImport(file, specifier))
  }
  entries.forEach(visit)
  return seen
}

function shippedFiles(folder: string): Set<string> {
  const packed = execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  return new Set(JSON.parse(packed)[0].files.map((file: { path: string }) => file.path))
}

function missingFrom(folder: string): string[] {
  const pkg: PackageJson = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
  const entries = sourceEntries(pkg)
  if (!pkg.files || !entries.length) return []
  const shipped = shippedFiles(folder)
  const within = (file: string) => file.slice(folder.length + 1)
  return [...reachable(entries.map((entry) => join(folder, entry)))].map(within).filter((file) => !shipped.has(file))
}

const problems = workspaceFolders().flatMap((folder) => {
  const missing = missingFrom(folder)
  return missing.length ? [`${folder}: needs, but wouldn't ship: ${missing.join(', ')}`] : []
})
report(problems, { failed: 'A package wouldn’t ship what its entries import', passed: `Every package ships what its entries import (${root.name}).` })
