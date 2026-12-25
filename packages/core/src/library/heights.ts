import type { IndexCache } from '../types'
import { whenIdle } from './whenIdle'

// Widths a height is kept for, to the nearest this many pixels: near enough for a skeleton, few enough to keep.
const WIDTH_STEP = 50

type Heights = Record<string, Record<string, number>>

const widthKey = (width: number): string => String(Math.round(width / WIDTH_STEP) * WIDTH_STEP)

// Saved when the page is idle; a store that's full, refused or throws keeps them for this visit alone.
export function rememberedHeights(base: URL, cache: IndexCache | undefined) {
  const key = `curlytail-heights:${base.href}`
  let heights: Heights = {}
  try {
    heights = (JSON.parse(cache?.getItem(key) ?? '{}') as Heights | null) ?? {}
  } catch {
    // None kept: the first draw of each widget keeps one.
  }

  let saving: Promise<void> | undefined
  const save = () =>
    (saving ??= whenIdle().then(() => {
      saving = undefined
      try {
        cache?.setItem(key, JSON.stringify(heights))
      } catch {
        // Kept for this visit alone.
      }
    }))

  const heightFor = (id: string, width: number): number | undefined => heights[id]?.[widthKey(width)]

  function drew(id: string, width: number, height: number): void {
    if (!(width > 0 && height > 0)) return
    const kept = (heights[id] ??= {})
    const at = widthKey(width)
    if (kept[at] === Math.round(height)) return
    kept[at] = Math.round(height)
    void save()
  }

  return { heightFor, drew }
}
