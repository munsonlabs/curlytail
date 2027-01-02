import type { Kit } from '../types'
import { builtinTokens } from './tokens'

// Curlytail's blocks drawn with tokens named for them alone: a Card's `card-bg`, `card-padding` and the rest.
const NAMED_FOR = ['Avatar', 'Badge', 'Box', 'Button', 'Card', 'Carousel', 'Image', 'Progress']

// A block's own tokens, by name: Curlytail's named for it, then those its spec gives.
export function blockTokens(kit: Kit, type: string): string[] {
  const named = NAMED_FOR.includes(type) ? builtinTokens.filter((token) => token.name.startsWith(`${type.toLowerCase()}-`)) : []
  return [...named, ...(kit.blocks[type]?.tokens ?? [])].map((token) => token.name)
}
