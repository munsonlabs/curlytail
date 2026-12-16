import { builtinBlocks } from '../blocks/builtin/index.js'
import { RESERVED_SOURCES } from '../scope.js'
import { lightTheme, tokens as builtinTokens } from '../theme/tokens.js'
import { checkedSource } from './defineSource.js'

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

const TOKEN_NAME = /^[a-z][a-z0-9-]*$/

/** A kit's own tokens, beside Curlytail's: each `{ name, default, description? }`, its name new. */
function tokensFrom(givenTokens = []) {
  const builtinNames = new Set(builtinTokens.map((token) => token.name))
  const tokens = []
  for (const token of givenTokens) {
    if (!TOKEN_NAME.test(token?.name ?? '')) throw new Error(`[curlytail] a token's name is lowercase letters, digits and dashes: "${token?.name}"`)
    if (builtinNames.has(token.name)) throw new Error(`[curlytail] "${token.name}" is a built-in token: set it in a theme`)
    if (tokens.some((kept) => kept.name === token.name)) throw new Error(`[curlytail] two tokens share the name "${token.name}"`)
    if (typeof token.default !== 'string') throw new Error(`[curlytail] token "${token.name}" needs a default`)
    tokens.push({ name: token.name, default: token.default, ...(token.description && { description: token.description }) })
  }
  return tokens
}

/**
 * Everything an app lets its widgets use: its `sources` (what bindings read), its own `blocks` beside the built-in
 * ones, its `themes` (the first is the default; light alone when it gives none), its own `tokens` beside Curlytail's,
 * and two hooks: `guard`, asked before every action (false, or a promise of false, stops it), and `track`, told of
 * each. A kit is a value, not a registry: two can share a page. Throws a sentence for anything that's wrong.
 */
export const createKit = ({ id, sources, blocks, themes, tokens, guard, track } = {}) => ({
  id,
  sources: sourcesFrom(sources),
  blocks: blocksFrom(blocks),
  themes: themes?.length ? themes : [lightTheme],
  tokens: tokensFrom(tokens),
  guard,
  track,
})
