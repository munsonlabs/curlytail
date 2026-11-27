#!/usr/bin/env node
/**
 * Runs a milestone's finish line: its tests, and every earlier milestone's, against your repo in `workspace`.
 *
 *   npm run check 2               your code, milestones 0 to 2
 *   npm run check 2 -- --solution the reference solution for milestone 2 instead
 *   npm run test:solutions        every milestone's solution against its tests: the tutorial checking itself
 */
import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2)
const solution = args.includes('--solution')
const milestones = readdirSync(new URL('../tests', import.meta.url))
  .map((file) => /^m(\d+)\.spec\.js$/.exec(file)?.[1])
  .filter(Boolean)
  .map(Number)
  .sort((a, b) => a - b)
const last = milestones.at(-1)

/** Runs milestones 0 to `upTo` against `target`, answering whether they passed. */
function run(upTo, target) {
  const files = milestones.filter((m) => m <= upTo).map((m) => `tests/m${String(m).padStart(2, '0')}.spec.js`)
  console.log(`\n▸ Milestone ${upTo}, against ${target}\n`)
  const result = spawnSync('npx', ['vitest', 'run', ...files], {
    stdio: 'inherit',
    env: { ...process.env, TUTORIAL_TARGET: target },
  })
  return result.status === 0
}

const solutionFor = (m) => `solutions/m${String(Math.max(m, 1)).padStart(2, '0')}`

if (args.includes('--all')) {
  const failed = milestones.filter((m) => !run(m, solutionFor(m)))
  if (failed.length) {
    console.error(`\n✗ The solutions for milestone ${failed.join(', ')} don't pass their own tests.`)
    process.exit(1)
  }
  console.log('\n✓ Every milestone’s solution passes its tests.')
} else {
  const upTo = Number(args.find((arg) => /^\d+$/.test(arg)) ?? last)
  if (!milestones.includes(upTo)) {
    console.error(`There's no milestone ${upTo}: they're ${milestones.join(', ')}.`)
    process.exit(1)
  }
  const passed = run(upTo, solution ? solutionFor(upTo) : 'workspace')
  console.log(passed ? `\n✓ Milestone ${upTo} done. On to the next one.` : `\n✗ Not yet: the failures above say what's missing.`)
  process.exit(passed ? 0 : 1)
}
