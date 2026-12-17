import type { Placeholder } from '@curlytail/core'

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

export function placeholderNote({ empty, error }: Placeholder): string {
  if (error !== undefined) return `It couldn’t draw: ${messageOf(error)}`
  if (empty) return `${empty} is empty here`
  return 'Nothing to show: give it some content'
}
