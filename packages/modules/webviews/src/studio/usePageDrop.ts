import { type Ref, computed, ref, watch } from 'vue'
import type { DraggedBlock, DropPosition } from '@curlytail/editor/host'
import { type MoveMessage, POINT_MESSAGE, type PointAnswer, type PointAsked, type PointedAt } from '@curlytail/sdk/api'
import { type DropIndicatorShape, dropZone, indicatorFor, useDragging } from '@curlytail/pegboard/drag'

// Where a block dragged onto the page goes by a widget's node, and dropping it there: the editor's `blockDrop`.
export interface PageDrop {
  positionAt(widget: string, dragged: DraggedBlock, node: string, at: number): DropPosition | undefined
  drop(widget: string, dragged: DraggedBlock, node: string, position: DropPosition): void
}

interface PageLanding {
  widget: string
  node: string
  position: DropPosition
  indicator: DropIndicatorShape
}

interface PageDropOptions {
  page: Readonly<Ref<HTMLIFrameElement | null | undefined>>
  cover: Readonly<Ref<HTMLElement | null | undefined>>
  scale: Readonly<Ref<number>>
  library: () => string
  origin: () => string
  // None where nothing can be dropped: off the drafts, or with no `blockDrop`.
  drop: () => PageDrop | undefined
}

// How long a drop waits for the page to say what's under it before it's given up.
const ANSWER_WITHIN = 1000

// The page says what's under the pointer, in its own pixels, asked once a frame; the newest answer is the one shown.
export function usePageDrop({ page, cover, scale, library, origin, drop }: PageDropOptions) {
  const dragging = useDragging(blockOf)
  const dropping = computed(() => (drop() ? dragging.value : undefined))
  const landing = ref<PageLanding>()
  let asked = 0
  let pointing: { x: number; y: number } | undefined
  // Dropped and waiting for the page's answer, as a quick drag can end before its moves were answered.
  let pending: DraggedBlock | undefined
  let moving: DraggedBlock | undefined

  function ask(x: number, y: number) {
    const at = page.value?.getBoundingClientRect()
    if (!at) return
    const question: PointAsked = { library: library(), ask: ++asked, x: (x - at.left) / scale.value, y: (y - at.top) / scale.value }
    page.value?.contentWindow?.postMessage({ type: POINT_MESSAGE, ...question }, origin())
  }

  function point({ x, y }: { x: number; y: number }) {
    const waiting = pointing
    pointing = { x, y }
    if (waiting) return
    requestAnimationFrame(() => {
      if (pointing) ask(pointing.x, pointing.y)
      pointing = undefined
    })
  }

  function dropAt(dragged: DraggedBlock, x: number, y: number) {
    pointing = undefined
    landing.value = undefined
    pending = dragged
    ask(x, y)
    setTimeout(() => pending === dragged && (pending = undefined), ANSWER_WITHIN)
  }

  // Where the block would go by what the page said, its node's box back in the window's pixels.
  function landingFor({ widget, node, box, at }: PointedAt, dragged: DraggedBlock): PageLanding | undefined {
    if (!widget || !node || !box || at === undefined) return undefined
    const position = drop()?.positionAt(widget, dragged, node, at)
    const shown = page.value?.getBoundingClientRect()
    if (!position || !shown) return undefined
    const by = scale.value
    const rect = { top: shown.top + box.top * by, left: shown.left + box.left * by, width: box.width * by, height: box.height * by }
    return { widget, node, position, indicator: indicatorFor(rect, position) }
  }

  function dropped(at: PageLanding | undefined, dragged: DraggedBlock) {
    if (at) drop()?.drop(at.widget, dragged, at.node, at.position)
  }

  function answered(answer: PointAnswer) {
    if (answer.ask !== asked) return
    if (pending) {
      dropped(landingFor(answer, pending), pending)
      pending = undefined
    } else if (dropping.value) landing.value = landingFor(answer, dropping.value)
  }

  function followed({ phase, from, to }: MoveMessage) {
    if (!drop()) return
    if (phase === 'start') moving = { from }
    const at = moving && to && landingFor(to, moving)
    if (phase === 'over') landing.value = at
    if (phase === 'drop' && moving) dropped(at, moving)
    if (phase === 'drop' || phase === 'cancel') {
      moving = undefined
      landing.value = undefined
    }
  }

  watch(cover, (element, _, cleanUp) => {
    if (!element) return
    const stop = dropZone(element, {
      accepts: (item) => !!blockOf(item),
      effect: 'copy',
      over: point,
      leave: () => (landing.value = undefined),
      drop: ({ item, x, y }) => {
        const dragged = blockOf(item)
        if (dragged) dropAt(dragged, x, y)
      },
    })
    cleanUp(stop)
  })

  return { dropping, landing, answered, followed }
}

// A block from Insert, read from what's dragged: a layer row or a canvas node is no block.
function blockOf({ block, props }: Record<string, unknown>): DraggedBlock | undefined {
  if (typeof block !== 'string') return undefined
  return props && typeof props === 'object' ? { block, props: props as Record<string, unknown> } : { block }
}
