import type { Client } from '../client/client'

// What a library (or one of its webviews, `news.player`) keeps while it's edited, by the client's names: `drafts(id)`
// reads it, `saveDrafts(id, value)` saves it.
export const KEPT = ['drafts', 'layouts', 'theme', 'icons', 'samples'] as const

export type Kept = (typeof KEPT)[number]

export type KeptValues = Partial<Record<Kept, unknown>>

const saverOf = (name: Kept) => `save${name[0]!.toUpperCase()}${name.slice(1)}` as `save${Capitalize<Kept>}`

// A part never given anything: nothing, or an empty list or object.
const isEmpty = (value: unknown) =>
  value == null || (Array.isArray(value) && !value.length) || (typeof value === 'object' && !Object.keys(value).length)

// As a person reads it in the studio: its theme is its look.
export const keptName = (name: Kept) => (name === 'theme' ? 'look' : name)

// Each part it has been given; an empty one is left out.
export async function readKept(client: Client, id: string): Promise<KeptValues> {
  const kept: KeptValues = {}
  for (const name of KEPT) {
    const value = await client[name](id)
    if (!isEmpty(value)) kept[name] = value
  }
  return kept
}

export async function saveKept(client: Client, id: string, kept: KeptValues): Promise<Kept[]> {
  const saved = KEPT.filter((name) => kept[name] !== undefined)
  for (const name of saved) await (client[saverOf(name)] as (id: string, value: unknown) => Promise<unknown>)(id, kept[name])
  return saved
}
