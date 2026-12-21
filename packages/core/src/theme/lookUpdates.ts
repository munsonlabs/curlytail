import type { Kit, LookOrigin, TemplateSide, TokenUpdate, TokenValues } from '../types'
import { kitTokens, tokenVar, tokenVars } from './tokens'

// What a library that sets nothing looks like: each token's default, under the kit's first theme.
export const kitLook = (kit: Kit): TokenValues =>
  tokenVars({ ...Object.fromEntries(kitTokens(kit).map((token) => [token.name, token.default])), ...kit.themes[0]?.values })

export const lookOrigin = (now: TokenValues): LookOrigin => ({ base: tokenVars(now) })

// A token the library never set follows the template's as it is; one it set to something else is the library's to pick.
export const isTokenClash = (update: TokenUpdate): boolean => update.library !== undefined && update.library !== update.now

export function lookUpdates(vars: TokenValues, origin: LookOrigin | undefined, now: TokenValues): TokenUpdate[] {
  if (!origin) return []
  const was = tokenVars(origin.base)
  const current = tokenVars(now)
  const own = tokenVars(vars)
  return [...new Set([...Object.keys(was), ...Object.keys(current)])]
    .filter((token) => was[token] !== current[token])
    .map((token) => ({
      token,
      ...(was[token] !== undefined && { was: was[token] }),
      ...(current[token] !== undefined && { now: current[token] }),
      ...(own[token] !== undefined && { library: own[token] }),
    }))
}

// The library's own values once it's taken the template's look: a clash picked for the template's is left to follow it.
export function updateLook(vars: TokenValues, updates: readonly TokenUpdate[], picks: Readonly<Record<string, TemplateSide>> = {}): TokenValues {
  const taken = new Set(updates.filter((update) => isTokenClash(update) && picks[update.token] === 'template').map((update) => update.token))
  return Object.fromEntries(Object.entries(vars).filter(([name]) => !taken.has(tokenVar(name))))
}
