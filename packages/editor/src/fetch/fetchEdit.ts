import type { Definition, FetchSpec } from '@curlytail/core'

const fetchesOf = (draft: Definition) => (draft.fetch ??= {})
const tidy = (draft: Definition) => {
  if (draft.fetch && !Object.keys(draft.fetch).length) delete draft.fetch
}

export function freeFetchName(draft: Definition, base = 'feed'): string {
  if (!draft.fetch?.[base]) return base
  let n = 2
  while (draft.fetch[`${base}${n}`]) n++
  return `${base}${n}`
}

export function addFetch(draft: Definition): string {
  const name = freeFetchName(draft)
  fetchesOf(draft)[name] = { url: '' }
  return name
}

export function setFetch(draft: Definition, name: string, change: Partial<FetchSpec>): void {
  const next: Record<string, unknown> = { ...draft.fetch?.[name], ...change }
  if ('bind' in change && change.bind) delete next.url
  if ('url' in change && change.url !== undefined) delete next.bind
  for (const [key, value] of Object.entries(next)) if (value === undefined) delete next[key]
  fetchesOf(draft)[name] = next as FetchSpec
}

export function renameFetch(draft: Definition, from: string, to: string): void {
  if (!draft.fetch?.[from] || !to || draft.fetch[to]) return
  draft.fetch = Object.fromEntries(Object.entries(draft.fetch).map(([name, spec]) => [name === from ? to : name, spec]))
}

export function removeFetch(draft: Definition, name: string): void {
  delete draft.fetch?.[name]
  tidy(draft)
}

export const fetchUses = (definition: Definition, name: string): number =>
  JSON.stringify({ root: definition.root, variants: definition.variants }).split(`fetch.${name}.`).length - 1
