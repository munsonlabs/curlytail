import { kitTokens } from '@curlytail/core/editing'
import type { Kit, TokenValues } from '@curlytail/core'

// What a size is read against: the kit, and the answer's own look over its first theme.
export interface Look {
  kit: Kit
  look?: TokenValues
}

const REM = 16

function tokenValue(name: string, { kit, look }: Look): string | undefined {
  return look?.[`--w-${name}`] ?? kit.themes[0]?.values[name] ?? kitTokens(kit).find((token) => token.name === name)?.default
}

// A value as CSS writes it: a number is a length in pixels, anything else isn't one.
export const cssText = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '')

// A size in pixels (`160px`, `10rem`, or a token holding one); none when it isn't a fixed one (`50%`, `auto`).
export function pixelsOf(value: unknown, look: Look, depth = 0): number | undefined {
  const text = cssText(value)
  const token = /^var\(--w-([\w-]+)\)$/.exec(text)
  if (token) return depth < 5 ? pixelsOf(tokenValue(token[1]!, look), look, depth + 1) : undefined
  const size = /^(\d+(?:\.\d+)?)(px|rem|em)$/.exec(text)
  return size ? Number(size[1]) * (size[2] === 'px' ? 1 : REM) : undefined
}
