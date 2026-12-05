import { builtinBlocks } from '../blocks/builtin/index.js'
import { checkedSource } from './defineSource.js'

/** The ids a source can't take: a widget reads these itself, so a source by that name would never be reached. */
const RESERVED_SOURCES = { item: 'is the current item of a Repeat', state: "is the widget's own state" }

/** A lookup with no prototype, so `sources[id]` finds only what's here, never `toString` and friends. */
const emptyLookup = () => Object.create(null)

function sourcesFrom(givenSources = []) {
  const sources = emptyLookup()
  for (const given of givenSources) {
    const source = checkedSource(given, 'source')
    if (Object.hasOwn(RESERVED_SOURCES, source.id)) throw new Error(`[curlytail] "${source.id}" ${RESERVED_SOURCES[source.id]}`)
    if (sources[source.id]) throw new Error(`[curlytail] two sources share the id "${source.id}"`)
    sources[source.id] = source
  }
  return sources
}

function blocksFrom(givenBlocks = []) {
  const blocks = Object.assign(emptyLookup(), builtinBlocks)
  for (const block of givenBlocks) {
    if (!block?.type) throw new Error('[curlytail] a block needs a type')
    if (Object.hasOwn(builtinBlocks, block.type)) throw new Error(`[curlytail] "${block.type}" is a built-in block`)
    if (!block.component) throw new Error(`[curlytail] block "${block.type}" needs a component`)
    blocks[block.type] = block
  }
  return blocks
}

/**
 * Everything an app lets its widgets use: its `sources` (what bindings read), its own `blocks` beside the built-in
 * ones, and two hooks: `guard`, asked before every action (false, or a promise of false, stops it), and `track`, told
 * of each. A kit is a value, not a registry: two can share a page. Throws a sentence for a source or block that's wrong.
 */
export const createKit = ({ id, sources, blocks, guard, track } = {}) => ({
  id,
  sources: sourcesFrom(sources),
  blocks: blocksFrom(blocks),
  guard,
  track,
})
