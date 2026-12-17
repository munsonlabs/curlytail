#!/usr/bin/env node
// What a reader downloads of core stays within budget: each entry a reader's page loads and every chunk it loads at once,
// gzipped together, as an app's bundler joins them into its own file, so how core's entries split what they share doesn't
// count, and its stylesheet, which holds every block's CSS. Vue is the app's, so it isn't counted. Run after a build;
// raise a budget on purpose, in the change that needs it.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'
import { report, stop } from '../script.ts'

const CORE_DIST = 'packages/core/dist'
const CORE_SOURCE = 'packages/core/src'

// A little over what each weighs now, gzipped, in kB.
const BUDGETS = [
  { file: 'index.mjs', kB: 23 },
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

function weight(file: string): { kB: number; files: string[] } {
  const files = file.endsWith('.mjs') ? [...loadedWith(file)] : [file]
  const bytes = gzipSync(Buffer.concat(files.map((each) => readFileSync(each))), { level: 9 }).length
  return { kB: bytes / 1024, files: files.map((each) => relative(CORE_DIST, each)) }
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
// Every token's default, and the first rule of each component's own CSS, the optional blocks' too.
const stylesheet = readFileSync(join(CORE_DIST, 'style.css'), 'utf8')
const tokenDefaults = [...readFileSync(join(CORE_SOURCE, 'theme/styles.css'), 'utf8').matchAll(/(--w-[a-z0-9-]+):/g)].map(([, name]) => name!)
const blockClasses = readdirSync(CORE_SOURCE, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.vue'))
  .flatMap((file) => /<style>\s*(\.[\w-]+)/.exec(readFileSync(join(CORE_SOURCE, file), 'utf8'))?.[1] ?? [])
for (const missing of [...tokenDefaults.map((name) => `${name}:`), ...blockClasses].filter((wanted) => !stylesheet.includes(wanted)))
  problems.push(`style.css hasn't ${missing}: every token's default and every block's CSS is in it`)

report(problems, { failed: 'What readers download is over its budget', passed: 'What readers download of Curlytail is within its budget.' })
