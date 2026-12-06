#!/usr/bin/env node
/**
 * Checks no dependency has a high or critical advisory against it (`npm audit`), but those known below, each with why
 * it can wait and what ends it. A new one fails, so it's fixed or written down here on purpose. Needs the network.
 *
 *   node buildtools/check-audit.mjs
 */
import { execFileSync } from 'node:child_process'
import { report } from './script.mjs'

const SERIOUS = new Set(['high', 'critical'])

/** Advisories known and waited on, by their address: none reaches a reader or a deployed studio. */
const KNOWN = {
  'https://github.com/advisories/GHSA-587h-7wmj-h5pm': 'The dev server’s editor launcher, on Windows only. Ends with vite-plus 1.',
  'https://github.com/advisories/GHSA-5qr3-w62x-jmwx':
    'vp fetching a package manager from a registry a repo names; this repo names npm’s own. Ends with vite-plus 1.6.',
}

/** `npm audit`'s answer, as JSON: it exits non-zero when it finds anything, so its output is read either way. */
function audit() {
  try {
    return JSON.parse(execFileSync('npm', ['audit', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }))
  } catch (error) {
    if (!error.stdout) throw error
    return JSON.parse(error.stdout)
  }
}

/** Every advisory npm found, once each: `{ name, severity, title, url }`. */
function advisories({ vulnerabilities = {} }) {
  const found = new Map()
  for (const { via } of Object.values(vulnerabilities)) for (const each of via) if (typeof each === 'object') found.set(each.url, each)
  return [...found.values()]
}

const serious = advisories(audit()).filter((advisory) => SERIOUS.has(advisory.severity))
for (const advisory of serious.filter((each) => KNOWN[each.url]))
  console.log(`  known, in ${advisory.name}: ${advisory.title}. ${KNOWN[advisory.url]}`)
const problems = serious
  .filter((advisory) => !KNOWN[advisory.url])
  .map(
    (advisory) =>
      `${advisory.name} (${advisory.severity}): ${advisory.title} ${advisory.url}. Upgrade it, or say why it can wait in buildtools/check-audit.mjs`,
  )
const gone = Object.keys(KNOWN).filter((url) => !serious.some((advisory) => advisory.url === url))
for (const url of gone) problems.push(`${url} is no longer found: take it out of buildtools/check-audit.mjs`)
report(problems, { failed: 'Dependencies have advisories against them', passed: 'No dependency has a high or critical advisory, but those known.' })
