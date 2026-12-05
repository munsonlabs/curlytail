import type { Guide, Rect, SnapLine } from '../../../../types/canvas'

export interface CanvasRulersProps {
  scale?: number
  origin?: { x: number; y: number }
  highlight?: Rect
  lines?: SnapLine[]
}

/** A tick along a ruler: `at` px from its start, its `value` in canvas units, labelled when `major`. */
export interface RulerTick {
  at: number
  value: number
  major: boolean
}

/** A guide being dragged: one already there (`index`) or a new one, let go `onRuler` to remove it. */
export interface GuideDrag extends Guide {
  index?: number
  onRuler: boolean
}
