#!/usr/bin/env node
/**
 * Checks what a reader downloads of Curlytail stays within its budget: core's main entry with every chunk it imports
 * as it loads (not those loaded later), and its stylesheet once it has one, gzipped. Vue is the app's, so it isn't
 * counted. Run after a build; raise a budget on purpose, in the change that needs it.
 *
 *   node buildtools/check-size.mjs
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'
import { report, stop } from './script.mjs'

const CORE_DIST = 'packages/core/dist'

/** Each file a reader loads, with the most it may weigh gzipped, in kB: a little over what it weighs now. */
const BUDGETS = [{ file: 'index.mjs', kB: 1 }]

/** The files a module imports as it loads: `import … from "./x.mjs"` and `import "./x.mjs"`, not `import("./x.mjs")`. */
const STATIC_IMPORT = /(?:^|[;}\s])import\s*(?:[^"'()]*?\s*from\s*)?["'](\.{1,2}\/[^"']+)["']/g

/** A module and every file it imports as it loads, by path. @param {string} file @param {Set<string>} [seen] */
function loadedWith(file, seen = new Set()) {
  if (seen.has(file)) return seen
  seen.add(file)
  for (const [, specifier] of readFileSync(file, 'utf8').matchAll(STATIC_IMPORT)) loadedWith(join(dirname(file), specifier), seen)
  return seen
}

/** What `file` weighs gzipped, with what it loads, in kB. @param {string} file */
function weight(file) {
  const files = file.endsWith('.mjs') ? [...loadedWith(file)] : [file]
  const bytes = files.reduce((total, each) => total + gzipSync(readFileSync(each), { level: 9 }).length, 0)
  return { kB: bytes / 1024, files: files.map((each) => relative(CORE_DIST, each)) }
}

if (!existsSync(join(CORE_DIST, 'index.mjs'))) stop('Core isn’t built: run npm run build first.')

const problems = []
for (const { file, kB } of BUDGETS) {
  const measured = weight(join(CORE_DIST, file))
  console.log(`  ${file}: ${measured.kB.toFixed(1)} kB of ${kB} kB gzipped (${measured.files.join(', ')})`)
  if (measured.kB > kB)
    problems.push(
      `${file} is ${measured.kB.toFixed(1)} kB gzipped, over its ${kB} kB: make it smaller, or raise the budget in buildtools/check-size.mjs on purpose`,
    )
}
report(problems, { failed: 'What readers download is over its budget', passed: 'What readers download of Curlytail is within its budget.' })
