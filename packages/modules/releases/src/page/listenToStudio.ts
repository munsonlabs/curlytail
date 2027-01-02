import {
  PAGE_READY,
  POINTER_MESSAGE,
  POINT_ANSWER,
  POINT_MESSAGE,
  SAFE_AREA_MESSAGE,
  type PointAsked,
  type SafeAreaMessage,
} from '@curlytail/sdk/api'
import { DRAFTING, DRAFTING_STYLE } from './drafting'
import { reportWidths } from './measuring'
import { MOVING_STYLE, followMoves } from './moving'
import { PICKING, PICKING_STYLE, pickOnClick } from './picking'
import { pointAt } from './pointing'
import { applySafeArea, clearSafeArea, covers } from './safeArea'

// Only the page framing it is heard, and only for `library`.
export function listenToStudio(library: string, { drafts = false }: { drafts?: boolean } = {}): () => void {
  const parent = globalThis.parent
  if (!parent || parent === globalThis.window) return () => {}
  const root = document.documentElement
  const style = Object.assign(document.createElement('style'), { textContent: [PICKING_STYLE, MOVING_STYLE, DRAFTING_STYLE].join('\n') })
  document.head.append(style)
  root.classList.toggle(DRAFTING, drafts)
  const picking = () => root.classList.contains(PICKING)
  const moves = drafts ? followMoves(library, parent, picking) : undefined
  const stopMeasuring = drafts ? reportWidths(library, parent) : undefined
  const stopPicking = pickOnClick(library, parent, picking, () => moves?.justMoved() ?? false)

  function heard(event: MessageEvent) {
    if (event.source !== parent || event.data?.library !== library) return
    if (event.data.type === POINTER_MESSAGE) root.classList.toggle(PICKING, event.data.mode === 'select')
    if (event.data.type === POINT_MESSAGE) {
      const { ask, x, y } = event.data as PointAsked
      parent.postMessage({ type: POINT_ANSWER, library, ask, ...pointAt(x, y) }, '*')
    }
    if (event.data.type === SAFE_AREA_MESSAGE) applySafeArea(root, event.data as SafeAreaMessage)
  }

  addEventListener('message', heard)
  // Listening may start after the frame's load, which the studio tells the pointer on: so it's asked for again.
  parent.postMessage({ type: PAGE_READY, library, cover: covers() }, '*')
  return () => {
    removeEventListener('message', heard)
    stopPicking()
    moves?.stop()
    stopMeasuring?.()
    root.classList.remove(PICKING, DRAFTING)
    clearSafeArea(root)
    style.remove()
  }
}
