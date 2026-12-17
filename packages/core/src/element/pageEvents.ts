import type { GuardedAction, Kit, TrackEvent } from '../types'

// Out of the shadow root (`composed`) and bubbling, so a page listens on the element or anywhere above it.
const send = (host: EventTarget, name: string, detail: unknown, cancelable: boolean): boolean =>
  host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable }))

export const tellPage = (host: EventTarget, event: TrackEvent): boolean => send(host, 'curlytail-track', event, false)

// The page has its say first: `preventDefault()` on `curlytail-action` stops it, as the kit's guard returning false
// does. The kit's own guard and track still run after.
export const withPageEvents = (kit: Kit, host: EventTarget): Kit => ({
  ...kit,
  guard: (action: GuardedAction) => (send(host, 'curlytail-action', action, true) ? (kit.guard?.(action) ?? true) : false),
  track: (event: TrackEvent) => {
    kit.track?.(event)
    tellPage(host, event)
  },
})
