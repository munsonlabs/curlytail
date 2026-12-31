import type { SetupSource } from '../types'

// One a context, so a page's widgets share it and the next page starts afresh; one for all where no context keys it.
const byContext = new WeakMap<object, WeakMap<SetupSource, unknown>>()
let withoutContext = new WeakMap<SetupSource, unknown>()

function madeFor(context: unknown) {
  if (!context || typeof context !== 'object') return withoutContext
  if (!byContext.has(context)) byContext.set(context, new WeakMap())
  return byContext.get(context)!
}

/**
 * What `source.page` made for `context`, made the first time it's asked for: what its widgets share, for the page itself
 * to read too (a video's sound, from the mute its widgets toggle). Undefined where the source has no `page`.
 */
export function pageStateOf<Page>(source: SetupSource<never, Page>, context: unknown): Page | undefined {
  if (!source.page) return undefined
  const made = madeFor(context)
  if (!made.has(source as SetupSource)) made.set(source as SetupSource, source.page(context))
  return made.get(source as SetupSource) as Page
}

/** What every source's `page` made for `context` dropped, for a page started again on the same context to start afresh. */
export function forgetPageState(context: unknown) {
  if (context && typeof context === 'object') byContext.delete(context)
  else withoutContext = new WeakMap()
}
