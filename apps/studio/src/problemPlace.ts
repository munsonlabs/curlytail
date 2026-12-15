import type { Problem } from '@curlytail/core'

export function problemPlace({ severity, nodeId, variant }: Problem): string {
  const kind = severity === 'warning' ? 'Warning' : 'Error'
  const node = nodeId ? ` at “${nodeId}”` : ''
  const inVariant = variant ? ` in the “${variant}” variant` : ''
  return `${kind}${node}${inVariant}`
}
