import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const PACKAGE = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(PACKAGE, 'dist')
const BUDGET_FILE = join(PACKAGE, 'buildtools/size-budget.json')
const LOCAL_IMPORT = /(?:from|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g

interface Row {
  name: string
  bytes: number
  budget: number
}

const gzippedSize = (file: string) => gzipSync(readFileSync(file)).length

/** The file and every file of the package's own it imports, however deep: what an app loads for it. */
function filesLoadedBy(entry: string, loaded = new Set<string>()): Set<string> {
  if (loaded.has(entry)) return loaded
  loaded.add(entry)
  if (!entry.endsWith('.mjs')) return loaded
  for (const [, path] of readFileSync(entry, 'utf8').matchAll(LOCAL_IMPORT)) filesLoadedBy(join(dirname(entry), path), loaded)
  return loaded
}

/** An entry's gzipped scripts; or, for a stylesheet named in the budget, the sheet alone. */
function sizeOf(name: string): number {
  if (name.endsWith('.css')) return gzippedSize(join(DIST, name))
  const scripts = [...filesLoadedBy(join(DIST, `${name}.mjs`))].filter((file) => file.endsWith('.mjs'))
  return scripts.reduce((total, file) => total + gzippedSize(file), 0)
}

const KILOBYTE = 1000
const kilobytes = (bytes: number) => `${(bytes / KILOBYTE).toFixed(2)} kB`

function printTable(rows: Row[]) {
  const lines = rows.map(({ name, bytes, budget }) => [
    name,
    kilobytes(bytes),
    kilobytes(budget),
    bytes > budget ? 'over' : `${Math.round((bytes / budget) * 100)}%`,
  ])
  const table = [['Entry', 'Gzipped', 'Budget', 'Used'], ...lines]
  const widths = table[0].map((_, column) => Math.max(...table.map((line) => line[column].length)))
  for (const line of table)
    console.log(line.map((cell, column) => (column ? cell.padStart(widths[column]) : cell.padEnd(widths[column]))).join('   '))
}

if (!existsSync(DIST)) {
  console.error('No dist/: build it first with `vp pack`.')
  process.exit(1)
}

// Each entry's allowance, in kilobytes gzipped (1 kB = 1000 bytes, as `vp pack` prints them).
const budget: Record<string, number> = JSON.parse(readFileSync(BUDGET_FILE, 'utf8'))
const rows = Object.entries(budget).map(([name, kilobytesAllowed]) => ({ name, bytes: sizeOf(name), budget: kilobytesAllowed * KILOBYTE }))
printTable(rows)

const over = rows.filter((row) => row.bytes > row.budget)
if (over.length) {
  console.error(
    `\nOver budget: ${over.map((row) => row.name).join(', ')}. Make it smaller, or raise its budget in buildtools/size-budget.json if it's worth it.`,
  )
  process.exit(1)
}
