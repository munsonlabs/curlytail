import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
/** What the repo's scripts share. Not a script itself. */

/**
 * Says why the script can't go on, and ends it.
 * @param {string} message
 * @returns {never}
 */
export function stop(message) {
  console.error(`\n✗ ${message}`)
  process.exit(1)
}

/**
 * Prints each problem and ends the script when there are any; otherwise prints that all's well.
 * @param {string[]} problems
 * @param {{ failed: string, passed: string }} sentences
 */
export function report(problems, { failed, passed }) {
  if (problems.length === 0) return console.log(`✓ ${passed}`)
  console.error(`✗ ${failed}:\n${problems.map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}

/** Every workspace's folder, from the repo's root: `packages/core`, `examples/timeline/packages/kit`… @returns {string[]} */
export function workspaceFolders() {
  const listed = execFileSync('npm', ['query', '.workspace'], { encoding: 'utf8' })
  return JSON.parse(listed).map((workspace) => workspace.location)
}

/**
 * Every file under `folder`, as paths from it, sorted, but those in a folder `leaveOut` names (`node_modules`, say);
 * none when there's no such folder.
 * @param {string} folder @param {{ leaveOut?: string[] }} [options] @returns {string[]}
 */
export function filesUnder(folder, { leaveOut = [] } = {}) {
  if (!existsSync(folder)) return []
  const isLeftOut = (entry) =>
    relative(folder, entry.parentPath)
      .split('/')
      .some((part) => leaveOut.includes(part))
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !isLeftOut(entry))
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
    .sort()
}
