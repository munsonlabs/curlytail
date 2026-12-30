import { reactive } from 'vue'
import { lift, whenHeld } from '../../drag/scripts/longPress'
import { pointerDrag } from '../../drag/scripts/pointerDrag'
import { SIDES } from './layout'
import { isRightToLeft, sideAsDrawn } from '../../../utils/direction'
import { remPx } from '../../../utils/remPx'
import type { DockDropZone, DockRect, Docks } from '../../../types/docks'

/** How far a press moves before it's a drag, not a click. */
const THRESHOLD = 4
/** How tall the band between two groups is, where a drop splits them. */
const BAND = 28
const TOP = 60
/** Half the gap a split line sits in, above the first group and below the last. */
const GAP = 8
const EDGE = 12

/**
 * Where a panel can be dropped, from what's on screen (each `DockSide`'s groups, `data-dock-group`): a group joins its
 * tabs, a band at the lines above, between and below groups makes a group of its own, and an empty side takes it whole.
 * Each is `{ rect, to, line? }`: `rect` where the pointer picks it, `line` (a band's) the y the split goes at,
 * in the gap, and `to` layout.ts's `movePanel` place. Right to left (`rightToLeft`), an empty start side is on the right.
 */
export function dropZones(state: Docks, { rightToLeft = false }: { rightToLeft?: boolean } = {}): DockDropZone[] {
  const docks = reactive(state)
  const zones: DockDropZone[] = []
  const bottom = window.innerHeight - EDGE
  for (const side of SIDES) {
    const groups = [...document.querySelectorAll(`[data-dock-group^="${side}:"]`)]
    if (!groups.length) {
      const width = docks.widths[side] * remPx()
      const left = sideAsDrawn(side, rightToLeft) === 'right' ? docks.room.right - EDGE - width : docks.room.left + EDGE
      zones.push({ rect: { left, top: TOP, width, height: bottom - TOP }, to: { side, at: 0 } })
      continue
    }
    const count = docks.docks[side].length
    const rects = groups.map((element) => element.getBoundingClientRect())
    const band = (rect: DOMRect, line: number, at: number): DockDropZone => ({
      rect: { left: rect.left, top: line - BAND / 2, width: rect.width, height: BAND },
      line,
      to: { side, at },
    })
    groups.forEach((element, i) => {
      const rect = rects[i]
      const index = Number(element.getAttribute('data-dock-group')?.split(':')[1])
      // Above it: in the gap after the group before, or just over the first.
      zones.push(band(rect, i ? (rects[i - 1].bottom + rect.top) / 2 : rect.top - GAP / 2, index))
      zones.push({
        rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
        to: { side, group: index, tab: true },
      })
      if (i === groups.length - 1) zones.push(band(rect, rect.bottom + GAP / 2, count))
    })
  }
  return zones
}

const inside = ({ rect }: { rect: DockRect }, x: number, y: number) =>
  x >= rect.left && x <= rect.left + rect.width && y >= rect.top && y <= rect.top + rect.height

/**
 * Drags panel `id` by its head, from `event`'s press, and drops it where a zone says (`movePanel`).
 * A press that doesn't move is a click, and one on a button, link or field is that control's. A finger drags it once
 * it's held the head still for a moment, the head lifting; moved first, it's a scroll.
 */
export function startPanelDrag(state: Docks, id: string, event: PointerEvent) {
  if (event.button !== 0 || (event.target as Element | null)?.closest?.('button, a, input')) return
  const head = event.currentTarget as Element
  const rightToLeft = isRightToLeft(head)
  if (event.pointerType !== 'touch') return dragPanel(state, id, event, rightToLeft)
  whenHeld(event, () => dragPanel(state, id, event, rightToLeft, lift(head)))
}

function dragPanel(state: Docks, id: string, event: PointerEvent, rightToLeft: boolean, setDown = () => {}) {
  const docks = reactive(state)
  pointerDrag(event, {
    move: (moved, { dx, dy }) => {
      if (!docks.panelDrag && Math.hypot(dx, dy) < THRESHOLD) return
      moved.preventDefault()
      const zones = docks.panelDrag?.zones ?? dropZones(state, { rightToLeft })
      const { clientX: x, clientY: y } = moved
      // Bands first: they lie over the groups' edges.
      const target = zones.find((zone) => zone.line !== undefined && inside(zone, x, y)) ?? zones.find((zone) => inside(zone, x, y))
      docks.panelDrag = { id, x, y, zones, target }
    },
    end: () => {
      setDown()
      const target = docks.panelDrag?.target
      docks.panelDrag = undefined
      if (target) docks.movePanel(id, target.to)
    },
  })
}
