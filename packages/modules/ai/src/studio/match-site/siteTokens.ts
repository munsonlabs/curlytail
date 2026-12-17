import { type Token, tokens } from '@curlytail/core'

const isColour = (value: string) => /^(#|rgb|hsl|oklch|transparent)/.test(value)
const ALSO = new Set(['font', 'font-heading', 'radius-sm', 'radius-md', 'radius-lg'])

// What a website's CSS can say of a widget's look: its colours, its two fonts and its corners, as the AI is asked for them.
export const SITE_TOKENS = tokens
  .filter((token: Token) => isColour(token.default) || ALSO.has(token.name))
  .map((token) => ({ name: `--w-${token.name}`, ...(token.description && { description: token.description }) }))

// An address as it's typed, `example.com` too.
export const siteAddress = (typed: string) => (/^https?:\/\//i.test(typed.trim()) ? typed.trim() : `https://${typed.trim()}`)
