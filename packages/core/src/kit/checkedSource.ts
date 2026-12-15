import { NAME_PATTERN, NAME_RULE } from '../definitions/scope'
import type { SetupSource, SourceSpec } from '../types'

const FIELD_TYPES = ['string', 'number', 'boolean', 'list', 'object', 'action']

interface LooseSource {
  id?: unknown
  setup?: unknown
  fields?: unknown
}

function fieldsProblem(fields: unknown): string | undefined {
  if (typeof fields !== 'object' || fields === null || Array.isArray(fields)) return 'has fields: what it gives, { <name>: { type } }'
  for (const [name, field] of Object.entries(fields as Record<string, { type?: unknown } | null>))
    if (!FIELD_TYPES.includes(field?.type as string)) return `field "${name}" needs a type: one of ${FIELD_TYPES.join(', ')}`
  return undefined
}

function sourceProblem(source: unknown): string | undefined {
  if (!source || typeof source !== 'object') return 'is { id, fields, setup }'
  const { id, setup, fields } = source as LooseSource
  if (typeof id !== 'string' || !NAME_PATTERN.test(id)) return `needs an id, ${NAME_RULE}: what a binding starts with (story, in "story.title")`
  if (typeof setup !== 'function') return 'needs setup ({ data, index, context }) => values'
  return fields === undefined ? undefined : fieldsProblem(fields)
}

export function checkedSource(source: SourceSpec, what: string): SetupSource {
  const problem = sourceProblem(source)
  if (problem) throw new Error(`[curlytail] ${what}${source?.id ? ` "${source.id}"` : ''}: ${problem}`)
  return source
}
