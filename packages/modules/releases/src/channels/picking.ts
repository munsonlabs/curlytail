import { PICK_MESSAGE, POINTER_MESSAGE, POINTER_READY } from '@curlytail/sdk/api'

const PICKING = 'curlytail-picking'

const PICKING_STYLE = `.${PICKING} [data-node-id]:hover { outline: 2px solid #3b82f6; outline-offset: -2px; cursor: pointer; }`

export interface Picked {
  widget: string
  node: string
}

export function pickedAt(target: EventTarget | null): Picked | undefined {
  const node = (target as Element | null)?.closest?.<HTMLElement>('[data-node-id]')
  const widget = node?.closest<HTMLElement>('[data-widget]')
  return node && widget ? { widget: widget.dataset.widget!, node: node.dataset.nodeId! } : undefined
}

// A page the studio frames, told its pointer mode: on `select`, a click doesn't act but says what it landed on, so the
// studio opens that widget with it picked. Only the page framing it is heard, and only for `library`.
export function listenForPicking(library: string): () => void {
  const parent = globalThis.parent
  if (!parent || parent === globalThis.window) return () => {}
  const root = document.documentElement
  const style = Object.assign(document.createElement('style'), { textContent: PICKING_STYLE })
  document.head.append(style)

  function heard(event: MessageEvent) {
    if (event.source !== parent || event.data?.type !== POINTER_MESSAGE || event.data.library !== library) return
    root.classList.toggle(PICKING, event.data.mode === 'select')
  }
  function clicked(event: MouseEvent) {
    if (!root.classList.contains(PICKING)) return
    const picked = pickedAt(event.target)
    if (!picked) return
    event.preventDefault()
    event.stopPropagation()
    parent.postMessage({ type: PICK_MESSAGE, library, ...picked }, '*')
  }

  addEventListener('message', heard)
  addEventListener('click', clicked, true)
  // Listening may start after the frame's load, which the studio tells the pointer on: so it's asked for again.
  parent.postMessage({ type: POINTER_READY, library }, '*')
  return () => {
    removeEventListener('message', heard)
    removeEventListener('click', clicked, true)
    root.classList.remove(PICKING)
    style.remove()
  }
}
