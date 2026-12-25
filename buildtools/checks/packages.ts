#!/usr/bin/env node
// Every file a public package's `exports` and `bin` name, and each folder of its `files`, is packed. After a build.
import { execFileSync } from 'node:child_process'
import { type Exported, manifestOf, publicPackages, report } from '../script.ts'

// Each file an entry names but its source, which only the repo reads.
function filesNamed(exported: Exported): string[] {
  if (typeof exported === 'string') return [exported.replace(/^\.\//, '')]
  return Object.entries(exported).flatMap(([condition, inner]) => (condition === 'workspace-source' ? [] : filesNamed(inner)))
}

function packedFiles(folder: string): string[] {
  const packed = execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  return JSON.parse(packed)[0].files.map((file: { path: string }) => file.path)
}

const isIn = (entry: string) => (file: string) => file === entry || file.startsWith(`${entry}/`)

// A folder of `files` that ships nothing (`dist`, before a build) is said once, not file by file.
function missingFrom(folder: string): string[] {
  const { exports = {}, bin = {}, files = [] } = manifestOf(folder)
  const packed = packedFiles(folder)
  const empty = files.filter((entry) => !packed.some(isIn(entry)))
  const named = new Set([...filesNamed(exports), ...filesNamed(bin)])
  const unshipped = [...named].filter((file) => !packed.includes(file) && !empty.some((entry) => isIn(entry)(file)))
  return [...empty.map((entry) => `${entry}/`), ...unshipped]
}

const problems = publicPackages().flatMap((folder) => {
  const missing = missingFrom(folder)
  return missing.length ? [`${folder}: names, but wouldn't ship: ${missing.join(', ')}`] : []
})
report(problems, { failed: 'A package wouldn’t ship what it names', passed: 'Every public package ships each file it names.' })
