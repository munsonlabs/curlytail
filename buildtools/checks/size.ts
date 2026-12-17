#!/usr/bin/env node
// What a reader downloads of each package named (`node buildtools/checks/size.ts packages/core`) stays within the
// budget in its `size-budget.json`. Run after a build; raise a budget on purpose, in the change that needs it.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'
import { report, stop } from '../script.ts'

// As `vp pack` prints them.
const BYTES_IN_A_KB = 1000

// A little over what each weighs now, gzipped, in kB.
const BUDGETS = [
  { file: 'index.mjs', kB: 23.5 },
  { file: 'layout.mjs', kB: 14.5 },
  { file: 'element.mjs', kB: 18.5 },
  { file: 'icon.mjs', kB: 5.5 },
  { file: 'video.mjs', kB: 1.5 },
  { file: 'embeds.mjs', kB: 3 },
  { file: 'forms.mjs', kB: 2 },
  { file: 'style.css', kB: 4 },
]

// `import … from "./x.mjs"` and `import "./x.mjs"`; not `import("./x.mjs")`, which loads later.
const STATIC_IMPORT = /(?:^|[;}\s])import\s*(?:[^"'()]*?\s*from\s*)?["'](\.{1,2}\/[^"']+)["']/g

function loadedWith(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen
  seen.add(file)
  for (const [, specifier] of readFileSync(file, 'utf8').matchAll(STATIC_IMPORT)) loadedWith(join(dirname(file), specifier), seen)
  return seen
}

// An entry with every chunk it loads at once, gzipped together, as an app's bundler joins them into its own file.
function weight(file: string): { kB: number; files: string[] } {
  const files = file.endsWith('.mjs') ? [...loadedWith(file)] : [file]
  const bytes = gzipSync(Buffer.concat(files.map((each) => readFileSync(each))), { level: 9 }).length
  return { kB: bytes / BYTES_IN_A_KB, files: files.map((each) => relative(dirname(file), each)) }
}

function overBudget(folder: string): string[] {
  const budgetFile = join(folder, 'size-budget.json')
  const dist = join(folder, 'dist')
  if (!existsSync(budgetFile)) stop(`${folder} has no size-budget.json.`)
  if (!existsSync(dist)) stop(`${folder} isn’t built: run npm run build first.`)
  const budgets: Record<string, number> = JSON.parse(readFileSync(budgetFile, 'utf8'))
  return Object.entries(budgets).flatMap(([file, kB]) => {
    const measured = weight(join(dist, file))
    console.log(`  ${folder}/dist/${file}: ${measured.kB.toFixed(1)} kB of ${kB} kB gzipped (${measured.files.join(', ')})`)
    if (measured.kB <= kB) return []
    return [`${folder}/dist/${file} is ${measured.kB.toFixed(1)} kB gzipped, over its ${kB} kB: make it smaller, or raise it in ${budgetFile}`]
  })
}

const folders = process.argv.slice(2)
if (!folders.length) stop('Name the packages to measure: node buildtools/checks/size.ts packages/core')
report(folders.flatMap(overBudget), { failed: 'What readers download is over its budget', passed: 'What readers download is within its budget.' })
