import { tokens as builtinTokens } from '../theme/tokens'
import type { Token } from '../types'

const TOKEN_NAME = /^[a-z][a-z0-9-]*$/

const builtinNames = new Set(builtinTokens.map((token) => token.name))

function checkedToken(token: Token, kept: readonly Token[]): Token {
  const name: unknown = token?.name
  if (typeof name !== 'string' || !TOKEN_NAME.test(name))
    throw new Error(`[curlytail] a token's name is lowercase letters, digits and dashes: "${String(name)}"`)
  if (builtinNames.has(name)) throw new Error(`[curlytail] "${name}" is a built-in token: set it in a theme`)
  if (kept.some((other) => other.name === name)) throw new Error(`[curlytail] two tokens share the name "${name}"`)
  if (typeof token.default !== 'string') throw new Error(`[curlytail] token "${name}" needs a default`)
  return token.description ? { name, default: token.default, description: token.description } : { name, default: token.default }
}

export function checkedTokens(given: readonly Token[] = []): Token[] {
  const kept: Token[] = []
  for (const token of given) kept.push(checkedToken(token, kept))
  return kept
}
