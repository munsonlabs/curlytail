#!/usr/bin/env node
// Nothing in `packages/` names where an app is served, or an example: that's the app's to give, as an option. `node buildtools/checks/agnostic.ts`
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { report } from '../script.ts'

const escapeForRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

// Each example's folder, and the name of each package in it: its root's is a plain word (`stories`), so it isn't one.
function exampleNames(): string[] {
  const examples = readdirSync('examples', { withFileTypes: true }).filter((entry) => entry.isDirectory())
  const packagesOf = (example: string) =>
    ['packages', 'apps', 'extensions']
      .map((folder) => `examples/${example}/${folder}`)
      .filter((folder) => existsSync(folder))
      .flatMap((folder) => readdirSync(folder).map((name) => `${folder}/${name}/package.json`))
      .filter((file) => existsSync(file))
      .map((file) => (JSON.parse(readFileSync(file, 'utf8')) as { name: string }).name)
  return examples.flatMap(({ name }) => [`examples/${name}`, ...packagesOf(name)])
}

const APP_SPECIFIC = [
  // An address only matters in what runs: a test may serve one, a README may show one.
  { pattern: /\b(?:localhost|127\.0\.0\.1):(\d+)/g, why: 'an app server’s address: take it as an option', onlyInCode: true },
  { pattern: /\bworkers\.dev\b/gi, why: 'a deployed studio’s address', onlyInCode: true },
  {
    pattern: new RegExp(`(?<![\\w-])(?:${exampleNames().map(escapeForRegExp).join('|')})(?![\\w-])`, 'g'),
    why: 'an example: Curlytail knows none',
    onlyInCode: false,
  },
]

const PICTURES_AND_FONTS = /\.(?:png|jpe?g|svg|gif|webp|woff2?)$/
// Changelogs keep what was said when.
const CHANGELOG = /(?:^|\/)CHANGELOG\.md$/

// A package's own default port is its to know: `curlytail-ai serve` listens on 4317.
const OWN_PORTS: Record<string, string[]> = { 'packages/modules/ai/': ['4317'] }

const owns = (file: string, port: string) => Object.entries(OWN_PORTS).some(([folder, ports]) => file.startsWith(folder) && ports.includes(port))

const isCode = (file: string) => /^packages\/(?:modules\/|third-party\/)?[^/]+\/(?:src|bin)\//.test(file)

function packageFiles(): string[] {
  const files = execFileSync('git', ['ls-files', 'packages'], { encoding: 'utf8' }).split('\n')
  return files.filter((file) => file && existsSync(file) && !PICTURES_AND_FONTS.test(file) && !CHANGELOG.test(file))
}

function problemsIn(file: string): string[] {
  const problems: string[] = []
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, index) => {
    for (const { pattern, why, onlyInCode } of APP_SPECIFIC) {
      if (onlyInCode && !isCode(file)) continue
      for (const match of line.matchAll(pattern))
        if (!(match[1] && owns(file, match[1]))) problems.push(`${file}:${index + 1}: "${match[0]}": ${why}`)
    }
  })
  return problems
}

report(packageFiles().flatMap(problemsIn), {
  failed: 'Curlytail names an app',
  passed: 'Curlytail names no app.',
})
