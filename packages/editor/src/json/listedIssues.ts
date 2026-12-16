import type { Problem } from '@curlytail/core'
import type { Issue } from '@curlytail/pegboard'

export const listedIssues = (issues: readonly Problem[]): Issue[] =>
  issues.map(({ message, severity, nodeId }) => ({ message, severity, target: nodeId && `#${nodeId}` }))

export const issueNode = (issue: Issue): string | undefined => issue.target?.slice(1)
