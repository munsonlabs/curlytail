import type { FieldHints } from '../types'

export function checkFieldHints(fieldHints: unknown): FieldHints | undefined {
  if (fieldHints === undefined) return undefined
  const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
  if (!isRecord(fieldHints)) throw new Error('[curlytail] fieldHints are field names by block and prop: { Repeat: { items: ["stories"] } }.')
  for (const [type, props] of Object.entries(fieldHints)) {
    if (!isRecord(props)) throw new Error(`[curlytail] fieldHints' ${type} is field names by prop: { items: ["stories"] }.`)
    for (const [prop, names] of Object.entries(props))
      if (!Array.isArray(names) || names.some((name) => typeof name !== 'string'))
        throw new Error(`[curlytail] fieldHints' ${type}.${prop} is a list of field names.`)
  }
  return fieldHints as FieldHints
}
