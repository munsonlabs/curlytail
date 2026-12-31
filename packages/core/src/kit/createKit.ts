import { builtinBlocks } from '../blocks/builtin'
import { RESERVED_SOURCES } from '../definitions/names'
import type { Block, Kit, KitAdditions, KitOptions, SetupSource, SourceSpec, Token } from '../types'
import { checkedBlock } from './checkedBlock'
import { checkedIcons, checkedIconSets } from './checkedIcons'
import { checkedReaders } from './checkedReaders'
import { checkedSource } from './checkedSource'
import { checkedThemes } from './checkedThemes'
import { checkedTokens } from './checkedTokens'
import { builtinSources } from './builtinSources'

// No prototype, so `sources[id]` finds only what's here, never `toString` and friends.
const lookupOf = <T>(entries: Record<string, T>): Record<string, T> => Object.assign(Object.create(null), entries)

// What every kit's widgets read with no source of the kit's own by that id: after the kit's own, as a picker lists them.
const withBuiltins = (own: Record<string, SetupSource>) =>
  lookupOf({ ...own, ...Object.fromEntries(Object.entries(builtinSources).filter(([id]) => !own[id])) })
const ownOf = (sources: Record<string, SetupSource>) =>
  lookupOf(Object.fromEntries(Object.entries(sources).filter(([id, source]) => source !== builtinSources[id])))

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
    if (Object.hasOwn(builtinBlocks, block?.type)) throw new Error(`[curlytail] "${block.type}" is a built-in block`)
    if (Object.hasOwn(blocks, block?.type)) throw new Error(`[curlytail] two blocks share the type "${block.type}"`)
    const checked = checkedBlock(block)
    blocks[checked.type] = checked
  }
  return blocks
}

// A block's own tokens are the kit's, after those the kit names itself, so its widgets' roots set their defaults.
const tokensWith = (tokens: readonly Token[] = [], blocks: readonly Block[] = []): Token[] =>
  checkedTokens([...tokens, ...blocks.flatMap((block) => block.tokens ?? [])])

function checkedFetch(fetch: KitOptions['fetch']): KitOptions['fetch'] {
  if (fetch !== undefined && typeof fetch !== 'function') throw new Error('[curlytail] fetch is a function, as the browser’s is')
  return fetch
}

function checkedSrcsetFor(srcsetFor: KitOptions['srcsetFor']): KitOptions['srcsetFor'] {
  if (srcsetFor !== undefined && typeof srcsetFor !== 'function')
    throw new Error('[curlytail] srcsetFor is a function, (src, data) => a picture’s srcset')
  return srcsetFor
}

export const createKit = ({
  id,
  sources,
  blocks,
  themes,
  tokens,
  readers,
  fetch,
  icons,
  iconSets,
  guard,
  track,
  srcsetFor,
}: KitOptions = {}): Kit => ({
  id,
  sources: withBuiltins(sourcesFrom(sources)),
  blocks: blocksFrom(blocks),
  themes: checkedThemes(themes),
  tokens: tokensWith(tokens, blocks),
  readers: checkedReaders(readers),
  fetch: checkedFetch(fetch),
  icons: checkedIcons(icons),
  iconSets: checkedIconSets(iconSets),
  guard,
  track,
  srcsetFor: checkedSrcsetFor(srcsetFor),
})

export const extendKit = (kit: Kit, { sources, blocks }: KitAdditions = {}): Kit => ({
  ...kit,
  sources: withBuiltins(sourcesFrom(sources, ownOf(kit.sources))),
  blocks: blocksFrom(blocks, kit.blocks),
  tokens: tokensWith(kit.tokens, blocks),
})
