import { buildIssues } from '@curlytail/core/definitions'
import type { BuildToCheck, Drawn } from '../types/index'

// The first thing a build couldn't draw, in a sentence; nothing when it draws, or doesn't say what it can. A warning
// (a prop it would draw without) doesn't stop it.
export function releaseProblem({ kit, version }: BuildToCheck, { widgets, layouts }: Drawn): string | undefined {
  if (!kit) return undefined
  const issue = buildIssues([{ name: version, manifest: kit }], widgets, layouts).find((found) => found.severity !== 'warning')
  return issue && `The app in build ${version} can't draw ${issue.part}: ${issue.message}`
}
