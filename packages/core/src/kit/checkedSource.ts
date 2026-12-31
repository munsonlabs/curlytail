import { isRecord } from '../definitions/isRecord'
import { NAME_PATTERN, NAME_RULE } from '../definitions/names'
import type { SetupSource, SourceSpec } from '../types'
import { composableSource } from './composableSource'

const FIELD_TYPES = ['string', 'number', 'boolean', 'list', 'object', 'action']

interface LooseSource {
  id?: unknown
  setup?: unknown
  use?: unknown
  page?: unknown
  fields?: unknown
  open?: unknown
}

function fieldsProblem(fields: unknown): string | undefined {
  if (!isRecord(fields)) return 'has fields: what it gives, { <name>: { type } }'
  for (const [name, field] of Object.entries(fields as Record<string, { type?: unknown } | null>))
    if (!FIELD_TYPES.includes(field?.type as string)) return `field "${name}" needs a type: one of ${FIELD_TYPES.join(', ')}`
  return undefined
}

function sourceProblem(source: unknown): string | undefined {
  if (!source || typeof source !== 'object') return 'is { id, fields, setup } or { id, fields, use }'
  const { id, setup, use, page, fields, open } = source as LooseSource
  if (typeof id !== 'string' || !NAME_PATTERN.test(id)) return `needs an id, ${NAME_RULE}: what a binding starts with (story, in "story.title")`
  if (setup !== undefined && use !== undefined) return 'takes setup or use, not both'
  if (typeof setup !== 'function' && typeof use !== 'function')
    return 'needs setup ({ data, index, context }) => values, or use: the composable it reads its values from'
  if (page !== undefined && (typeof page !== 'function' || use !== undefined))
    return 'gives page as a function, (context) => the state a page’s widgets share, beside setup'
  if (open !== undefined && typeof open !== 'boolean') return 'is open (true) or not: whether it reads paths its fields don’t declare'
  return fields === undefined ? undefined : fieldsProblem(fields)
}

export function checkedSource(source: SourceSpec, what: string): SetupSource {
  const problem = sourceProblem(source)
  if (problem) throw new Error(`[curlytail] ${what}${source?.id ? ` "${source.id}"` : ''}: ${problem}`)
  return 'use' in source ? composableSource(source) : source
}
