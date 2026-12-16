#!/usr/bin/env node
// What a reader downloads of core stays within budget: its main entry and every chunk it loads at once, gzipped together,
// as an app's bundler joins them into its own file, so how core's entries split what they share doesn't count. Vue is the
// app's, so it isn't counted. Run after a build; raise a budget on purpose, in the change that needs it.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'
import { report, stop } from '../script.ts'

const CORE_DIST = 'packages/core/dist'

// A little over what each weighs now, gzipped, in kB.
const BUDGETS = [{ file: 'index.mjs', kB: 20.5 }]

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

if (!existsSync(join(CORE_DIST, 'index.mjs'))) stop('Core isn’t built: run npm run build first.')

const problems: string[] = []
for (const { file, kB } of BUDGETS) {
  const measured = weight(join(CORE_DIST, file))
  console.log(`  ${file}: ${measured.kB.toFixed(1)} kB of ${kB} kB gzipped (${measured.files.join(', ')})`)
  if (measured.kB > kB)
    problems.push(
      `${file} is ${measured.kB.toFixed(1)} kB gzipped, over its ${kB} kB: make it smaller, or raise the budget in buildtools/checks/size.ts on purpose`,
    )
}
report(problems, { failed: 'What readers download is over its budget', passed: 'What readers download of Curlytail is within its budget.' })
