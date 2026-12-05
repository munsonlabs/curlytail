import { composableSource } from './composableSource.js'

const SOURCE_ID = /^[a-zA-Z][a-zA-Z0-9]*$/
const FIELD_TYPES = ['string', 'number', 'boolean', 'list', 'object', 'action']

/** What's wrong with a source, as a sentence, or nothing: `createKit` and `defineSource` ask the same. */
function sourceProblem(source) {
  if (!source || typeof source !== 'object') return 'is { id, fields, setup } or { id, fields, use }'
  const { id, setup, use, fields } = source
  if (!SOURCE_ID.test(id ?? '')) return 'needs an id, a name of letters and digits, starting with a letter: what a binding starts with'
  if (setup !== undefined && use !== undefined) return 'takes setup or use, not both'
  if (typeof setup !== 'function' && typeof use !== 'function') return 'needs setup ({ data, index, context }) => values, or use: a composable'
  for (const [name, field] of Object.entries(fields ?? {}))
    if (!FIELD_TYPES.includes(field?.type)) return `field "${name}" needs a type: one of ${FIELD_TYPES.join(', ')}`
  return undefined
}

/** `source` as a kit keeps it (a composable's `use` made its `setup`), or a sentence thrown for what's wrong, naming `what`. */
export function checkedSource(source, what) {
  const problem = sourceProblem(source)
  if (problem) throw new Error(`[curlytail] ${what}${source?.id ? ` "${source.id}"` : ''}: ${problem}`)
  return source.use ? composableSource(source) : source
}

/**
 * A source: what bindings read under its `id` (`story.title`). `fields` are what it gives, each `{ type }`. Its values
 * come from `setup({ data, index, context })`, or from `use(props, context)`, a composable. Throws a sentence for
 * what's wrong.
 */
export const defineSource = (source) => checkedSource(source, 'defineSource')
