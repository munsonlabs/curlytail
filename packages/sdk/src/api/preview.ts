export const DRAFTS_MESSAGE = 'curlytail:drafts'
export const DRAFTS_READY = 'curlytail:drafts-ready'
export const POINTER_MESSAGE = 'curlytail:pointer'
export const PICK_MESSAGE = 'curlytail:pick'
export const POINTER_READY = 'curlytail:pointer-ready'

export interface DraftsMessage {
  library: string
  widgets: unknown[]
  vars?: Record<string, string>
}

interface Frame {
  postMessage(message: unknown, targetOrigin: string): void
}

// Through JSON, so a reactive proxy is sent as the plain data it holds, which postMessage can copy.
export function postDrafts(frame: Frame | null | undefined, origin: string, { library, widgets, vars }: DraftsMessage) {
  frame?.postMessage(JSON.parse(JSON.stringify({ type: DRAFTS_MESSAGE, library, widgets, vars: vars ?? {} })), origin)
}
