import type { Problem } from '@curlytail/core'

// One of the validator's problems as a line: where it is (after `prefix`, with its severity when asked), then what's wrong.
export function formatProblem(problem: Problem, { severity = false, prefix }: { severity?: boolean; prefix?: string } = {}): string {
  const where = [
    prefix,
    severity && (problem.severity ?? 'error'),
    problem.variant && `(variant ${problem.variant})`,
    problem.nodeId && `#${problem.nodeId}`,
  ].filter(Boolean)
  return where.length ? `${where.join(' ')}: ${problem.message}` : problem.message
}
