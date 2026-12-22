import { computed, nextTick, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { isTyping } from '../utils/isTyping'
import { heardWithin, useContainedRoot } from './useContainedRoot'
import { pointerDrag } from '../features/drag/scripts/pointerDrag'
import type { FitOptions, Size } from '../types/canvas'

/**
 * The view of a canvas an editor draws on, as design tools have it: zoomed by a pinch about the point under it, panned with
 * Space held, fitted to what's on it, and dotted at a spacing that suits the zoom.
 */

// Controls a browser or Reka presses, ticks or moves with Space, which a pan mustn't take from them.
const SPACE_ROLES = ['button', 'switch', 'checkbox', 'radio', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'tab', 'slider']
const TAKES_SPACE = ['button', 'summary', ...SPACE_ROLES.map((role) => `[role="${role}"]`)].join(', ')
const ownsSpace = (event: Event): boolean => event.target instanceof Element && event.target.matches(TAKES_SPACE)

const MIN_ZOOM = 0.25
const MAX_ZOOM = 3

/** The dots' spacing at `scale`, doubled or halved to stay between 12px and 24px apart. */
export function gridSpacing(scale: number): number {
  let size = 18 * scale
  while (size < 12) size *= 2
  while (size > 24) size /= 2
  return size
}

/**
 * The biggest the content (`box`, as drawn at `scale`) can be and still show whole in `view`, with
 * `padding` left round it (for the bars), up to `max`, in steps of 5%, never under a quarter.
 */
export function fitScale(box: Size, view: Size, { scale, max = 1.5, padding = { x: 160, y: 200 } }: FitOptions & { scale: number }): number {
  const fit = Math.min((view.width - padding.x) / (box.width / scale), (view.height - padding.y) / (box.height / scale), max)
  return Math.max(MIN_ZOOM, Math.floor(fit * 20) / 20)
}

/** The zoom a wheel (or a pinch, which browsers send as one with ⌘/Ctrl) of `deltaY` makes of `scale`, to the percent. */
export const zoomByWheel = (scale: number, deltaY: number): number =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(scale * Math.exp(-deltaY * 0.01) * 100) / 100))

// Measured on the content itself, so a margin centring it is taken into account.
function keepStill(view: HTMLElement | null | undefined, content: HTMLElement | null | undefined, { clientX, clientY }: WheelEvent, ratio: number) {
  if (!view || !content || ratio === 1) return
  const before = content.getBoundingClientRect()
  const point = { x: (clientX - before.left) * ratio, y: (clientY - before.top) * ratio }
  void nextTick(() => {
    const after = content.getBoundingClientRect()
    view.scrollBy({ left: after.left + point.x - clientX, top: after.top + point.y - clientY })
  })
}

interface CanvasViewOptions extends Omit<FitOptions, 'padding'> {
  // A getter or a ref when what's over the canvas changes (a panel opened beside it): the fit follows it.
  padding?: MaybeRefOrGetter<FitOptions['padding']>
  scale: () => number
  zoom: (value: number) => void
  fit: (value: number) => void
}

/**
 * Wires a canvas (the scrolling element) and its content to the view: `scale()` is the zoom it's drawn at,
 * `zoom(value)` is told of a pinch, `fit(value)` of the scale that fits as either resizes. Returns the dots' `grid`
 * spacing, and whether Space is held (`space`) and a pan is under way (`panning`), for the cursor.
 */
export function useCanvasView(
  canvas: MaybeRefOrGetter<HTMLElement | null | undefined>,
  content: MaybeRefOrGetter<HTMLElement | null | undefined>,
  { scale, zoom, fit, padding, max }: CanvasViewOptions,
) {
  function refit() {
    const view = toValue(canvas)
    const box = toValue(content)?.getBoundingClientRect()
    if (!view || !box?.width || !box.height) return
    fit(fitScale(box, { width: view.clientWidth, height: view.clientHeight }, { scale: scale(), max, padding: toValue(padding) }))
  }
  useResizeObserver([() => toValue(canvas), () => toValue(content)], refit)
  watch(() => toValue(padding), refit, { deep: true })

  useEventListener(
    canvas,
    'wheel',
    (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const before = scale()
      const after = zoomByWheel(before, event.deltaY)
      zoom(after)
      keepStill(toValue(canvas), toValue(content), event, after / before)
    },
    { passive: false },
  )

  const space = ref(false)
  const panning = ref(false)
  const root = useContainedRoot()
  useEventListener(window, 'keydown', (event) => {
    if (event.code !== 'Space' || isTyping(event) || ownsSpace(event) || !heardWithin(root, event)) return
    event.preventDefault()
    space.value = true
  })
  useEventListener(window, 'keyup', (event) => {
    if (event.code === 'Space') space.value = false
  })
  useEventListener(
    canvas,
    'pointerdown',
    (event: PointerEvent) => {
      if (!space.value) return
      event.preventDefault()
      event.stopPropagation()
      const element = toValue(canvas)
      if (!element) return
      const { scrollLeft: left, scrollTop: top } = element
      panning.value = true
      pointerDrag(event, {
        move: (_: PointerEvent, { dx, dy }: { dx: number; dy: number }) => {
          element.scrollLeft = left - dx
          element.scrollTop = top - dy
        },
        end: () => {
          panning.value = false
          const swallow = (e: Event) => {
            e.preventDefault()
            e.stopPropagation()
          }
          window.addEventListener('click', swallow, { capture: true, once: true })
          setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0)
        },
      })
    },
    { capture: true },
  )

  return { grid: computed(() => gridSpacing(scale())), space, panning }
}
