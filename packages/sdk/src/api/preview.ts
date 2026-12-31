import type { Channel } from './api'

export const DRAFTS_MESSAGE = 'curlytail:drafts'
export const DRAFTS_READY = 'curlytail:drafts-ready'
export const POINTER_MESSAGE = 'curlytail:pointer'
export const PICK_MESSAGE = 'curlytail:pick'
export const PAGE_READY = 'curlytail:page-ready'
export const POINT_MESSAGE = 'curlytail:point'
export const POINT_ANSWER = 'curlytail:point-answer'
export const MOVE_MESSAGE = 'curlytail:move'
export const PART_WIDTHS_MESSAGE = 'curlytail:part-widths'
export const SAFE_AREA_MESSAGE = 'curlytail:safe-area'

// A page the studio frames can be on its drafts: drawn from what the studio posts it, never from a release.
export type PageChannel = Channel | 'drafts'

export interface DraftsMessage {
  library: string
  widgets: unknown[]
  vars?: Record<string, string>
  icons?: Record<string, unknown>
  layouts?: unknown[]
  // The kept extensions a release would name, by address, so the page draws their blocks as it will once published.
  extensions?: string[]
}

// Asked of a page the studio frames, as a block is dragged over it: what's at this point, in the page's own pixels.
// `ask` counts up, so an answer to an older question is told apart.
export interface PointAsked {
  library: string
  ask: number
  x: number
  y: number
}

// What's there: the widget and its node, the node's box in the page's pixels, and how far down it the point is, 0 to
// 1. None of those where the point is on no widget.
export interface PointAnswer {
  library: string
  ask: number
  widget?: string
  node?: string
  box?: { top: number; left: number; width: number; height: number }
  at?: number
}

export type PointedAt = Omit<PointAnswer, 'library' | 'ask'>

// Said by a framed page as a block on it is pressed and dragged, in the studio's pointer mode `select`: it `start`s, goes
// `over` what's under the pointer, and is `drop`ped there, or `cancel`led.
export interface MoveMessage {
  library: string
  phase: 'start' | 'over' | 'drop' | 'cancel'
  from: { widget: string; node: string }
  to?: PointedAt
}

// Said by a framed page on its drafts as its parts are drawn or resized: each widget in them, by id, and the widths it's
// drawn at, in the page's pixels, once each.
export interface PartWidths {
  library: string
  widths: Record<string, number[]>
}

// Said by a framed page as it starts listening, which may be after its frame's load: the studio tells it its pointer,
// and, drawn edge to edge (its viewport meta saying `viewport-fit=cover`), its device's safe area.
export interface PageReady {
  library: string
  cover: boolean
}

// The safe area of the device a framed page is drawn on, in CSS pixels: the page reads each as
// `--curlytail-safe-area-top` (and right, bottom, left), as it reads `env(safe-area-inset-top)` in an app.
export interface SafeAreaMessage {
  library: string
  top: number
  right: number
  bottom: number
  left: number
}

interface Frame {
  postMessage(message: unknown, targetOrigin: string): void
}

// Through JSON, so a reactive proxy is sent as the plain data it holds, which postMessage can copy.
export function postDrafts(frame: Frame | null | undefined, origin: string, { library, widgets, vars, icons, layouts, extensions }: DraftsMessage) {
  const message = {
    type: DRAFTS_MESSAGE,
    library,
    widgets,
    vars: vars ?? {},
    icons: icons ?? {},
    layouts: layouts ?? [],
    extensions: extensions ?? [],
  }
  frame?.postMessage(JSON.parse(JSON.stringify(message)), origin)
}
