import { nextTick, onMounted, ref, shallowRef, watch, type Ref } from 'vue'
import { useEventListener, useRafFn, useResizeObserver } from '@vueuse/core'
import type { Edges } from '../types/canvas'
import type { ScriptDocs } from '../types/docs'

/**
 * Whether any two of `rects` (`{ left, right, top, bottom }`, as `getBoundingClientRect` gives them) overlap, or come
 * closer side by side than `gap` pixels: bars in a row that touch.
 */
export function overlapping(rects: Edges[], gap = 8): boolean {
  return rects.some((a, i) =>
    rects.slice(i + 1).some((b) => a.top < b.bottom && b.top < a.bottom && a.left < b.right + gap && b.left < a.right + gap),
  )
}

/** Whether any of `rects` runs past the left or right of `width` (the window's): a bar on its own that doesn't fit. */
export const offEdge = (rects: Edges[], width: number): boolean => rects.some((r) => r.left < 0 || r.right > width)

interface FitLevelOptions {
  levels: number
  root: () => Element | null | undefined
  selector?: string
  gap?: number
  level?: Ref<number>
}

/**
 * How far floating bars collapse to fit the window: `level` is the least of 0 (everything shown) to `levels` at which
 * none of the bars (`selector`, under `root()`) overlap, run off the window or the root, or overflow what holds them,
 * each level the bars drawing less. Worked out again as the window, any bar or what holds one changes size (a bar's
 * room growing lets it unfold): from 0 up, between frames, so nothing's drawn half-collapsed. `level`, when given, is
 * the ref it sets.
 */
export function useFitLevel({ levels, root, selector = '[data-fit-bar]', gap = 8, level = ref(0) }: FitLevelOptions) {
  const bars = () => [...(root()?.querySelectorAll<HTMLElement>(selector) ?? [])]
  const rects = () => bars().map((bar) => bar.getBoundingClientRect())
  // Each bar's width once it fitted, and its holder's: a change to one (a label coming in, a panel closing beside it)
  // fits them again; their own collapsing doesn't.
  let fitted = new Map<Element, number>()
  const watched = shallowRef<HTMLElement[]>([])
  let fitting = false

  // A bar squeezed by what holds it, its content clipped or scrolling inside it, doesn't fit either.
  const squeezed = () => bars().some((bar) => bar.scrollWidth > bar.clientWidth + 1)
  // Nor one past the root's sides, which may stop short of the window's (a page's margin) and clip what runs past them.
  const pastRoot = (now: Edges[]) => {
    const box = root()?.getBoundingClientRect()
    return !!box?.width && now.some((r) => r.left < box.left - 1 || r.right > box.right + 1)
  }
  const roomy = (now: Edges[]) => !overlapping(now, gap) && !offEdge(now, window.innerWidth) && !pastRoot(now) && !squeezed()

  async function fit() {
    if (fitting) return
    fitting = true
    try {
      level.value = 0
      await nextTick()
      while (level.value < levels && !roomy(rects())) {
        level.value++
        await nextTick()
      }
      watched.value = bars().flatMap((bar) => (bar.parentElement ? [bar, bar.parentElement] : [bar]))
      fitted = new Map(watched.value.map((element) => [element, element.getBoundingClientRect().width]))
    } finally {
      fitting = false
    }
  }
  // In the next frame, never while the browser's still telling what resized: changing the bars then would resize them
  // again within the same frame, which it reports as a loop.
  const { resume: fitSoon } = useRafFn(() => void fit(), { immediate: false, once: true })
  useResizeObserver(watched, (entries) => {
    const changed = ({ target }: ResizeObserverEntry) => Math.abs((fitted.get(target) ?? 0) - target.getBoundingClientRect().width) > 1
    if (entries.some(changed)) fitSoon()
  })
  useEventListener('resize', fitSoon)
  onMounted(() => void fit())
  // And again when the root's another, or turns up after mounting (drawn once something's loaded).
  watch(root, (element) => element && void fit(), { flush: 'post' })
  return { level, fit }
}

export const docs: ScriptDocs = {
  useFitLevel: {
    howItWorks: [
      'You mark the bars with `data-fit-bar`, and decide what each `level` draws: 0 is everything, and each level up gives something way.',
      '`useFitLevel` measures them: they don’t fit while two overlap, one runs off the window or past the root’s sides, or one is squeezed (its content wider than it is).',
      'When something changes size (the window, a bar, or what holds one), it starts again from 0 and goes up a level at a time, a tick apart, until they fit or there are no levels left.',
      'It does that between frames, so you only ever see the level that fits, never one on the way.',
      'It remembers each bar’s width once it fits, so a bar folding doesn’t set it off again: only a real change does, like a label coming in or a panel closing beside it.',
    ],
    tryIt: 'Drag the grip on the room’s right edge to make it narrower: the bars fold a step at a time.',
    usage: `<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { BaseButton, EditorPill, useFitLevel } from '@curlytail/pegboard'

const toolbar = useTemplateRef<HTMLElement>('toolbar')
// 0 while everything fits; 1 once the bars marked data-fit-bar need to fold.
const { level } = useFitLevel({ levels: 1, root: () => toolbar.value })
</script>

<template>
  <div ref="toolbar" style="display: flex; gap: 0.5rem">
    <EditorPill data-fit-bar>
      <BaseButton icon="i-lucide-upload" :label="level >= 1 ? undefined : 'Publish'" aria-label="Publish" />
    </EditorPill>
  </div>
</template>`,
  },
}
