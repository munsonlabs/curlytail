import type { IconSet, Kit } from '../types'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export const isIconAddress = (base: unknown): base is string => typeof base === 'string' && /^https?:\/\/\S+$/.test(base) && base.includes('{name}')

const SET_ID = /^[a-z0-9][a-z0-9_-]*$/i

const wordsBy = (value: unknown): Record<string, string> =>
  isRecord(value)
    ? Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && !!entry[1].trim()))
    : {}

// What's well formed of a set as it was given, or nothing when nothing is.
export function iconSetOf(value: unknown): IconSet | undefined {
  if (!isRecord(value)) return undefined
  const base = typeof value.base === 'string' && (SET_ID.test(value.base) || isIconAddress(value.base)) ? value.base : undefined
  const custom = wordsBy(value.custom)
  const map = wordsBy(value.map)
  if (!base && !Object.keys(custom).length && !Object.keys(map).length) return undefined
  return { ...(base && { base }), ...(Object.keys(custom).length && { custom }), ...(Object.keys(map).length && { map }) }
}

const lastWithIcons = new WeakMap<Kit, { icons: unknown; kit: Kit }>()

// A library's set over the kit's own; the same kit back for the same set, and the kit itself for none.
export function withIcons(kit: Kit, icons: unknown): Kit {
  const set = iconSetOf(icons)
  if (!set) return kit
  const last = lastWithIcons.get(kit)
  if (last && last.icons === icons) return last.kit
  const themed = { ...kit, icons: set }
  lastWithIcons.set(kit, { icons, kit: themed })
  return themed
}
