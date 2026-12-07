#!/usr/bin/env node
/**
 * Publishes a preview of every public package in `packages/` to pkg.pr.new, for this commit: an address an app can
 * install from before a release. A private package is never published, so with none public there's nothing to do.
 * Run after CI's build, with its dist in place.
 *
 *   node .github/scripts/publish-previews.mjs
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const PACKAGE_FOLDERS = ['packages', 'packages/modules', 'packages/third-party']

/** Every folder in `packages/` with a package.json that isn't private. @returns {string[]} */
function publicPackages() {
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
