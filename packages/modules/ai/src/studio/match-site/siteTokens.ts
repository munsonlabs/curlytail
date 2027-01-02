import { type Token, builtinTokens } from '@curlytail/core'

const isColor = (value: string) => /^(#|rgb|hsl|oklch|transparent)/.test(value)
const ALSO = new Set(['font', 'font-heading', 'radius-sm', 'radius-md', 'radius-lg'])

// What a website's CSS can say of a widget's look: its colors, its two fonts and its corners, as the AI is asked for them.
export const SITE_TOKENS = builtinTokens
  .filter((token: Token) => isColor(token.default) || ALSO.has(token.name))
  .map((token) => ({ name: `--w-${token.name}`, ...(token.description && { description: token.description }) }))

// An address as it's typed, `example.com` too.
export const siteAddress = (typed: string) => (/^https?:\/\//i.test(typed.trim()) ? typed.trim() : `https://${typed.trim()}`)
