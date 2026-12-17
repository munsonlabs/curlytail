import { inject, provide } from 'vue'

/** How many widgets deep a Widget block may draw, inside the outermost. */
export const MAX_DEPTH = 4

const NESTING = Symbol('curlytail-nesting')

/**
 * What a `<Widget>` hands the Widget blocks inside it: `component`, the `<Widget>` itself, handed down because
 * importing it here would be a cycle (it imports its nodes, which import the blocks); its `depth`, 0 for the outermost;
 * the `ancestors`, every widget drawn around this point; and what an inner widget is drawn with: its `kit`, the
 * library's `definitions`, the `data`, `context`, `theme` and `scheme`.
 */
export const provideNesting = (nesting) => provide(NESTING, nesting)

export const injectNesting = () => inject(NESTING, undefined)

/**
 * Whether a widget may be drawn under `parent` (the nesting of the widget around it, if any): never inside itself,
 * however deep, as it would never end, and no deeper than `MAX_DEPTH`, as a long enough chain of others wouldn't either.
 */
export const drawsHere = (id, parent) => !parent || (parent.depth < MAX_DEPTH && !parent.ancestors.includes(id))
