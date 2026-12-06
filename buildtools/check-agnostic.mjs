#!/usr/bin/env node
/**
 * Checks Curlytail knows no app: nothing in `packages/` (source, commands, tests and docs) names a publisher, a kit, an
 * app or where one is served. Those are the app's to give, as options or settings, so Curlytail works the same for any
 * app. `examples/` and `apps/` are apps, so they may.
 *
 *   node buildtools/check-agnostic.mjs
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { report } from './script.mjs'

const APP_SPECIFIC = [
  // An address only matters in what runs: a test may serve one, a README may show one.
  { pattern: /\b(?:localhost|127\.0\.0\.1):(\d+)/g, why: 'an app server’s address: take it as an option', onlyInCode: true },
  { pattern: /\bworkers\.dev\b/gi, why: 'a deployed studio’s address', onlyInCode: true },
  { pattern: /\b(?:unherd|spectator|kaldor|munaibh)\b/gi, why: 'a publisher or a person: use example.com' },
  { pattern: /\b(?:pugpig|bolt)\b/gi, why: 'an app: it belongs in its kit' },
  { pattern: /\b(?:timeline|clips|term-picker|termPicker)\b/gi, why: 'a kit or a webview: it belongs in the app' },
]

const PICTURES_AND_FONTS = /\.(?:png|jpe?g|svg|gif|webp|woff2?)$/
const CHANGELOG = /(?:^|\/)CHANGELOG\.md$/

/** A package's own address is its to know: `curlytail-ai serve` will listen on 4317 by default. */
const OWN_PORTS = { 'packages/modules/ai/': ['4317'] }

/** @param {string} file @param {string} port */
const owns = (file, port) => Object.entries(OWN_PORTS).some(([folder, ports]) => file.startsWith(folder) && ports.includes(port))

/** @param {string} file */
const isCode = (file) => /^packages\/(?:modules\/|third-party\/)?[^/]+\/(?:src|bin)\//.test(file)

/** Every file in `packages/` that git has, but pictures, fonts and changelogs (which keep what was said when). */
function packageFiles() {
  const files = execFileSync('git', ['ls-files', 'packages'], { encoding: 'utf8' }).split('\n')
  return files.filter((file) => file && existsSync(file) && !PICTURES_AND_FONTS.test(file) && !CHANGELOG.test(file))
}

/** @param {string} file */
function problemsIn(file) {
  const problems = []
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
