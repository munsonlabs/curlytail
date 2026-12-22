import type { JsonLocation } from '../../../../../types/json'

/** Where an object's `"id": …` is in JSON as `JSON.stringify(value, null, 2)` writes it: its start, end and line. */
export function locateInJson(text: string, id: string): JsonLocation | undefined {
  const needle = `"id": ${JSON.stringify(id)}`
  const start = text.indexOf(needle)
  if (start < 0) return undefined
  const line = text.slice(0, start).split('\n').length - 1
  return { start, end: start + needle.length, line }
}
