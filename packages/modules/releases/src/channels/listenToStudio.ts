import { POINTER_MESSAGE, POINTER_READY, POINT_ANSWER, POINT_MESSAGE, type PointAsked } from '@curlytail/sdk/api'
import { DRAFTING, DRAFTING_STYLE } from './drafting'
import { MOVING_STYLE, followMoves } from './moving'
import { PICKING, PICKING_STYLE, pickOnClick } from './picking'
import { pointAt } from './pointing'

// A page the studio frames, listening to it. Told its pointer mode, on `select` a click picks (`picking.ts`). Asked
// what's at a point, as a block is dragged over it, it says (`pointing.ts`). On its `drafts`, its parts are outlined and
// its empty regions shown (`drafting.ts`), and a block dragged on it is followed (`moving.ts`). Only the page framing
// it is heard, and only for `library`.
export function listenToStudio(library: string, { drafts = false }: { drafts?: boolean } = {}): () => void {
  const parent = globalThis.parent
  if (!parent || parent === globalThis.window) return () => {}
  const root = document.documentElement
  const style = Object.assign(document.createElement('style'), { textContent: [PICKING_STYLE, MOVING_STYLE, DRAFTING_STYLE].join('\n') })
  document.head.append(style)
  root.classList.toggle(DRAFTING, drafts)
  const picking = () => root.classList.contains(PICKING)
  const moves = drafts ? followMoves(library, parent, picking) : undefined
  const stopPicking = pickOnClick(library, parent, picking, () => moves?.justMoved() ?? false)

  function heard(event: MessageEvent) {
    if (event.source !== parent || event.data?.library !== library) return
    if (event.data.type === POINTER_MESSAGE) root.classList.toggle(PICKING, event.data.mode === 'select')
    if (event.data.type === POINT_MESSAGE) {
      const { ask, x, y } = event.data as PointAsked
      parent.postMessage({ type: POINT_ANSWER, library, ask, ...pointAt(x, y) }, '*')
    }
  }

  addEventListener('message', heard)
  // Listening may start after the frame's load, which the studio tells the pointer on: so it's asked for again.
  parent.postMessage({ type: POINTER_READY, library }, '*')
  return () => {
    removeEventListener('message', heard)
    stopPicking()
    moves?.stop()
    root.classList.remove(PICKING, DRAFTING)
    style.remove()
  }
}
