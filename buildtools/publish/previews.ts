#!/usr/bin/env node
// Every public package in `packages/`, and `apps/`' (the AI command), to pkg.pr.new, for this commit: an address to
// install from before a release. Run after CI's build, with its dist in place.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const PACKAGE_FOLDERS = ['packages', 'packages/modules', 'packages/third-party', 'apps']

function publicPackages(): string[] {
  return PACKAGE_FOLDERS.filter((parent) => existsSync(parent)).flatMap((parent) =>
    readdirSync(parent, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(parent, entry.name, 'package.json')))
      .map((entry) => join(parent, entry.name))
      .filter((folder) => !JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')).private),
  )
}

const folders = publicPackages()
if (folders.length === 0) {
  console.log('Every package is private: nothing to preview.')
  process.exit(0)
}

console.log(`Previewing ${folders.join(', ')}`)
const { status } = spawnSync('vp', ['dlx', 'pkg-pr-new', 'publish', ...folders.map((folder) => `./${folder}`), '--no-template'], {
  stdio: 'inherit',
})
process.exit(status ?? 1)
