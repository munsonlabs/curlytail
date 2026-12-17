import { buildProblems } from '@curlytail/core/definitions'
import type { KitManifest } from '@curlytail/core'
import type { BuildToCheck, Drawn } from '../types/index'

// What a build draws with: its kit, and the blocks the library's extensions add, as a release brings them.
export const kitWithAdded = ({ kit, added }: BuildToCheck): KitManifest | undefined =>
  kit && added ? { ...kit, blocks: { ...kit.blocks, ...added } } : kit

// The first thing a build couldn't draw; nothing when it draws, or doesn't say what it can. A warning (a prop it would
// draw without) doesn't stop it.
export function cantDraw(build: BuildToCheck, { widgets, layouts }: Drawn): { part: string; message: string } | undefined {
  const manifest = kitWithAdded(build)
  if (!manifest) return undefined
  const issue = buildProblems([{ name: build.version, manifest }], widgets, layouts).find((found) => found.severity !== 'warning')
  return issue && { part: issue.part, message: issue.message }
}

export function releaseProblem(build: BuildToCheck, drawn: Drawn): string | undefined {
  const found = cantDraw(build, drawn)
  return found && `The app in build ${build.version} can't draw ${found.part}: ${found.message}`
}
