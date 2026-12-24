import { isStyleValue, kitTokens } from '@curlytail/core/editing'
import type { Kit } from '@curlytail/core'

// What's wrong with a look: a name that isn't one of the kit's tokens, written as a library keeps it (`--w-accent`), or a
// value a widget wouldn't draw, as one that loads something (`url(…)`) never is.
export function lookProblems(kit: Kit, vars: Record<string, unknown> = {}): string[] {
  const names = new Set(kitTokens(kit).map((token) => `--w-${token.name}`))
  return Object.entries(vars).flatMap(([name, value]) => {
    if (!names.has(name)) return [`${name} isn't one of the kit's tokens`]
    return isStyleValue(value) ? [] : [`${name}: ${JSON.stringify(value)} isn't a value a token takes, a CSS value that loads nothing`]
  })
}
