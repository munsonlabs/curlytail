#!/usr/bin/env node
// Every public package to pkg.pr.new for this commit, an address to install from before a release. After CI's build.
import { spawnSync } from 'node:child_process'
import { manifestOf, publicPackages } from '../script.ts'

const folders = publicPackages()
console.log(`Previewing ${folders.join(', ')}`)
const { status, stdout, stderr } = spawnSync('vp', ['exec', 'pkg-pr-new', 'publish', ...folders.map((folder) => `./${folder}`), '--no-template'], {
  encoding: 'utf8',
})
process.stdout.write(stdout)
process.stderr.write(stderr)
// A commit's previews can't be replaced: one already there (from its branch, or a run again) is left as it is, and
// pkg.pr.new then neither comments on a pull request nor moves `@<branch>` to it.
if (status !== 0 && /Commit previews are immutable/.test(`${stdout}${stderr}`)) {
  const where = folders.map((folder) => `https://pkg.pr.new/${process.env.GITHUB_REPOSITORY}/${manifestOf(folder).name}@${process.env.GITHUB_SHA}`)
  console.log(`This commit is already previewed on pkg.pr.new, at:\n${where.join('\n')}`)
  if (process.env.GITHUB_REF_NAME === 'main') console.log('::warning::pkg.pr.new had this commit already, so @main was not moved to it now.')
  process.exit(0)
}
process.exit(status ?? 1)
