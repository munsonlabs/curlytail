import { ref, unref, watch, type MaybeRef } from 'vue'

/** How far ahead of the screen something draws: about a screen, so it's there before it's scrolled to. */
const AHEAD = '600px 0px'
/** The longest the rest wait for the page to be idle, when it never is. */
const AT_MOST = 3000

/**
 * What's waiting to draw while the page is idle, in the order it asked: the top of the page first. One is drawn each
 * time, so the page keeps answering between them however many there are.
 */
const waiting = new Set<() => void>()
let scheduled = false
/** Runs `run` when the page is next idle; Safari has no `requestIdleCallback`, so a frame later instead. */
function nextIdle(run: () => void) {
  if (globalThis.requestIdleCallback) globalThis.requestIdleCallback(() => run(), { timeout: AT_MOST })
  else setTimeout(() => run(), 16)
}

function drawNext() {
  scheduled = false
  const [draw] = waiting
  if (!draw) return
  waiting.delete(draw)
  draw()
  idleSoon()
}
function idleSoon() {
  if (scheduled || !waiting.size) return
  scheduled = true
  nextIdle(drawNext)
}

interface NearOptions {
  /** How far ahead of the screen it draws, as an `IntersectionObserver`'s `rootMargin`. */
  ahead?: string
}

/**
 * Calls `draw()` once, for `el`: when it comes within about a screen of the view, or when its turn comes while the page
 * is idle, so everything's drawn in the end without drawing it all at once. Answers a function that stops waiting.
 */
export function drawWhenNear(el: Element, draw: () => void, { ahead = AHEAD }: NearOptions = {}): (() => void) | undefined {
  if (typeof IntersectionObserver === 'undefined') {
    draw()
    return undefined
  }
  let done = false
  const once = () => {
    if (done) return
    done = true
    stop()
    draw()
  }
  const seen = new IntersectionObserver(([entry]) => entry?.isIntersecting && once(), { rootMargin: ahead })
  seen.observe(el)
  waiting.add(once)
  idleSoon()
  function stop() {
    seen.disconnect()
    waiting.delete(once)
  }
  return stop
}

/**
 * Whether the element in `target` (a template ref) is near enough to draw yet: `false` until it comes within about a
 * screen of the view or the page has an idle moment for it, then `true` for good. For a page of many heavy things,
 * so it draws what's seen first and the rest a little after.
 */
export function useNear(target: MaybeRef<Element | null | undefined>, options?: NearOptions) {
  const near = ref(false)
  watch(
    () => unref(target),
    (el, _, onCleanup) => {
      if (!el || near.value) return
      onCleanup(drawWhenNear(el, () => (near.value = true), options) ?? (() => {}))
    },
    { immediate: true, flush: 'post' },
  )
  return near
}
