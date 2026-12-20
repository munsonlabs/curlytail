import type { Terms } from './types'

export function withTerms(followed: Terms, terms: Terms): Terms {
  const next = { ...followed }
  for (const [taxonomy, names] of Object.entries(terms)) next[taxonomy] = [...new Set([...(followed[taxonomy] ?? []), ...names])]
  return next
}

// A taxonomy left with nothing goes.
export function withoutTerms(followed: Terms, terms: Terms): Terms {
  const next = { ...followed }
  for (const [taxonomy, names] of Object.entries(terms)) {
    const left = (followed[taxonomy] ?? []).filter((name) => !names.includes(name))
    if (left.length) next[taxonomy] = left
    else delete next[taxonomy]
  }
  return next
}

export const followsAll = (followed: Terms, terms: Terms): boolean =>
  Object.entries(terms).every(([taxonomy, names]) => names.every((name) => (followed[taxonomy] ?? []).includes(name)))
