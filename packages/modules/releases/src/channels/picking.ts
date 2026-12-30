import { PICK_MESSAGE } from '@curlytail/sdk/api'
import { nodeAt } from './pointing'

export const PICKING = 'curlytail-picking'

export const PICKING_STYLE = [
  `.${PICKING} [data-node-id]:hover { outline: 2px solid #3b82f6; outline-offset: -2px; cursor: pointer; }`,
  `.${PICKING} [data-node-id] { user-select: none; -webkit-user-select: none; }`,
].join('\n')

// With the pointer on select, a click doesn't act but says what it landed on, so the studio opens that widget with it
// picked; not the click that ends a move (`justMoved`), whatever it lands on.
export function pickOnClick(library: string, parent: Window, picking: () => boolean, justMoved: () => boolean) {
  function clicked(event: MouseEvent) {
    if (!picking()) return
    const moved = justMoved()
    const found = nodeAt(event.target)
    if (!found) return
    event.preventDefault()
    event.stopPropagation()
    if (!moved) parent.postMessage({ type: PICK_MESSAGE, library, ...found.picked }, '*')
  }
  addEventListener('click', clicked, true)
  return () => removeEventListener('click', clicked, true)
}
