import { buildIssues } from '@curlytail/core/definitions'
import type { BuildToCheck, Drawn } from '../types/index'

// The first thing a build couldn't draw; nothing when it draws, or doesn't say what it can. A warning (a prop it would
// draw without) doesn't stop it.
export function cantDraw({ kit, version, added }: BuildToCheck, { widgets, layouts }: Drawn): { part: string; message: string } | undefined {
  if (!kit) return undefined
  const manifest = added ? { ...kit, blocks: { ...kit.blocks, ...added } } : kit
  const issue = buildIssues([{ name: version, manifest }], widgets, layouts).find((found) => found.severity !== 'warning')
  return issue && { part: issue.part, message: issue.message }
}

export function releaseProblem(build: BuildToCheck, drawn: Drawn): string | undefined {
  const found = cantDraw(build, drawn)
  return found && `The app in build ${build.version} can't draw ${found.part}: ${found.message}`
}
