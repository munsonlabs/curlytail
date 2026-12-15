import { builtinBlocks } from '../blocks/builtin'
import { RESERVED_SOURCES } from '../definitions/scope'
import type { Block, Kit, KitAdditions, KitOptions, SetupSource, SourceSpec } from '../types'
import { checkedSource } from './checkedSource'
import { checkedThemes } from './checkedThemes'
import { checkedTokens } from './checkedTokens'

// No prototype, so `sources[id]` finds only what's here, never `toString` and friends.
const lookupOf = <T>(entries: Record<string, T>): Record<string, T> => Object.assign(Object.create(null), entries)

function sourcesFrom(given: SourceSpec[] = [], kept: Record<string, SetupSource> = {}): Record<string, SetupSource> {
  const sources = lookupOf(kept)
  for (const option of given) {
    const source = checkedSource(option, 'source')
    if (Object.hasOwn(RESERVED_SOURCES, source.id))
      throw new Error(`[curlytail] "${source.id}" ${RESERVED_SOURCES[source.id]}, so no source can take it`)
    if (sources[source.id]) throw new Error(`[curlytail] two sources share the id "${source.id}"`)
    sources[source.id] = source
  }
  return sources
}

function blocksFrom(given: Block[] = [], kept: Record<string, Block> = builtinBlocks): Record<string, Block> {
  const blocks = lookupOf(kept)
  for (const block of given) {
    if (typeof block?.type !== 'string' || !block.type) throw new Error('[curlytail] a block needs a type: what a node names it by')
    if (Object.hasOwn(builtinBlocks, block.type)) throw new Error(`[curlytail] "${block.type}" is a built-in block`)
    if (blocks[block.type]) throw new Error(`[curlytail] two blocks share the type "${block.type}"`)
    if (!block.component) throw new Error(`[curlytail] block "${block.type}" needs a component`)
    blocks[block.type] = block
  }
  return blocks
}

export const createKit = ({ id, sources, blocks, themes, tokens, guard, track }: KitOptions = {}): Kit => ({
  id,
  sources: sourcesFrom(sources),
  blocks: blocksFrom(blocks),
  themes: checkedThemes(themes),
  tokens: checkedTokens(tokens),
  guard,
  track,
})

export const extendKit = (kit: Kit, { sources, blocks }: KitAdditions = {}): Kit => ({
  ...kit,
  sources: sourcesFrom(sources, kit.sources),
  blocks: blocksFrom(blocks, kit.blocks),
})
