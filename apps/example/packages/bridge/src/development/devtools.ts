import type { MockNative } from './mockNative'
import { pageStorage } from './storage'

const REMEMBERED = 'example-devtools-subscriber'
const TAG = 'example-devtools'

const PANEL = `
  <style>
    :host { all: initial; }
    * { box-sizing: border-box; font: 12px/1.4 system-ui, sans-serif; }
    .devtools-toggle { position: fixed; right: 12px; bottom: 12px; z-index: 2147483647; padding: 6px 10px; border: 0; border-radius: 6px; background: #122033; color: #fff; cursor: pointer; }
    .devtools-panel { position: fixed; right: 12px; bottom: 48px; z-index: 2147483647; display: grid; gap: 8px; width: 240px; padding: 12px; border-radius: 8px; background: #fff; color: #122033; box-shadow: 0 8px 32px rgb(0 0 0 / 0.3); }
    .devtools-panel[hidden] { display: none; }
    .devtools-heading { margin: 0; font-weight: 600; }
    .devtools-check { display: flex; gap: 6px; align-items: center; }
  </style>
  <button class="devtools-toggle" type="button">Reader</button>
  <form class="devtools-panel" hidden>
    <p class="devtools-heading">The pretend native side</p>
    <label class="devtools-check"><input type="checkbox" name="subscriber"> Subscribes</label>
  </form>
`

// What the panel last set, else what the page started with.
export const rememberedSubscriber = (fallback: boolean): boolean => {
  const kept = pageStorage.get(REMEMBERED)
  return kept === null ? fallback : kept === 'true'
}

// A panel over the page for being another reader, sent to the page as the native side would send it.
export function mountDevtools(native: MockNative, page: Document = document): void {
  if (page.querySelector(TAG)) return
  const host = page.createElement(TAG)
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = PANEL
  page.body.append(host)
  const form = root.querySelector('form')!
  const subscriber = form.elements.namedItem('subscriber') as HTMLInputElement
  subscriber.checked = native.subscriber
  root.querySelector('button')!.addEventListener('click', () => (form.hidden = !form.hidden))
  subscriber.addEventListener('change', () => {
    pageStorage.set(REMEMBERED, String(subscriber.checked))
    native.tell({ type: 'subscriber', subscriber: subscriber.checked })
  })
}
