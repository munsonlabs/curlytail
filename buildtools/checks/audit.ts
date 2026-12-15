#!/usr/bin/env node
// No dependency has a high or critical advisory but those known below, each with why it can wait. Needs the network.
import { execFileSync } from 'node:child_process'
import { report } from '../script.ts'

interface Advisory {
  name: string
  severity: string
  title: string
  url: string
}

const SERIOUS = new Set(['high', 'critical'])

// None reaches a reader or a deployed studio.
const KNOWN: Record<string, string> = {
  'https://github.com/advisories/GHSA-587h-7wmj-h5pm': 'The dev server’s editor launcher, on Windows only. Ends with vite-plus 1.',
  'https://github.com/advisories/GHSA-5qr3-w62x-jmwx':
    'vp fetching a package manager from a registry a repo names; this repo names npm’s own. Ends with vite-plus 1.6.',
}

function audit(): { vulnerabilities?: Record<string, { via: (string | Advisory)[] }> } {
  try {
    return JSON.parse(execFileSync('npm', ['audit', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }))
  } catch (error) {
    // npm audit exits non-zero when it finds anything, so its output is read either way.
    const { stdout } = error as { stdout?: string }
    if (!stdout) throw error
    return JSON.parse(stdout)
  }
}

function advisories({ vulnerabilities = {} }: ReturnType<typeof audit>): Advisory[] {
  const found = new Map<string, Advisory>()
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
      `${advisory.name} (${advisory.severity}): ${advisory.title} ${advisory.url}. Upgrade it, or say why it can wait in buildtools/checks/audit.ts`,
  )
const gone = Object.keys(KNOWN).filter((url) => !serious.some((advisory) => advisory.url === url))
for (const url of gone) problems.push(`${url} is no longer found: take it out of buildtools/checks/audit.ts`)
report(problems, { failed: 'Dependencies have advisories against them', passed: 'No dependency has a high or critical advisory, but those known.' })
