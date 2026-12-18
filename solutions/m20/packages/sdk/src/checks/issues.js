/** One of the validator's problems as a line: where it is (after `prefix`, with its severity when asked), then what's wrong. */
export function formatIssue(issue, { severity = false, prefix } = {}) {
  const where = [prefix, severity && (issue.severity ?? 'error'), issue.variant && `(variant ${issue.variant})`, issue.nodeId && `#${issue.nodeId}`].filter(
    Boolean,
  )
  return where.length ? `${where.join(' ')}: ${issue.message}` : issue.message
}
