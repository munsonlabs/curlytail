import type { Definition } from '@curlytail/core'
import type { DefinitionRead } from '../types'

export const jsonOf = (definition: Definition | undefined): string => JSON.stringify(definition, null, 2) ?? ''

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export function definitionFrom(text: string): DefinitionRead {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    return { error: `Not JSON yet: ${(error as Error).message}` }
  }
  if (!isObject(value)) return { error: 'A widget is an object: { "id", "root", … }' }
  if (typeof value.id !== 'string' || !value.id) return { error: 'A widget needs an id' }
  if (!isObject(value.root)) return { error: 'A widget needs a root' }
  return { definition: value as unknown as Definition }
}
