import type { SchemePreference } from '@curlytail/core'
import type { Editor, Pointer } from '../types'

export const WIDTHS = [
  { label: 'Narrow', value: 280, icon: 'i-lucide-smartphone' },
  { label: 'Medium', value: 360, icon: 'i-lucide-tablet' },
  { label: 'Wide', value: 520, icon: 'i-lucide-monitor' },
]

// The canvas's widths, and those the open widget's page draws it at (`drawnWidths`), but for one it already has.
export function widthChoices(editor: Pick<Editor, 'drawnWidths' | 'selectedId'>) {
  const drawn = (editor.drawnWidths[editor.selectedId ?? ''] ?? []).filter((each) => !WIDTHS.some((own) => own.value === each.value))
  return [...WIDTHS, ...drawn.map((each) => ({ ...each, icon: 'i-lucide-app-window' }))]
}

// How far a frame's edge drags it.
export const MIN_WIDTH = 240
export const MAX_WIDTH = 1200

export const SCHEMES: { label: string; value: SchemePreference; icon: string }[] = [
  { label: 'Page', value: 'auto', icon: 'i-lucide-sun-moon' },
  { label: 'Light', value: 'light', icon: 'i-lucide-sun' },
  { label: 'Dark', value: 'dark', icon: 'i-lucide-moon' },
]

export type FrameMode = 'one' | 'samples' | 'edges' | 'widths' | 'schemes' | 'variants'

export const FRAME_MODES: { label: string; value: FrameMode; icon: string }[] = [
  { label: 'One', value: 'one', icon: 'i-lucide-square' },
  { label: 'Samples', value: 'samples', icon: 'i-lucide-gallery-horizontal' },
  { label: 'Edge cases', value: 'edges', icon: 'i-lucide-triangle-alert' },
  { label: 'Widths', value: 'widths', icon: 'i-lucide-columns-3' },
  { label: 'Light and dark', value: 'schemes', icon: 'i-lucide-sun-moon' },
  { label: 'Variants', value: 'variants', icon: 'i-lucide-git-branch' },
]

export const POINTERS: { label: string; value: Pointer; icon: string; tip: string; key: string }[] = [
  { label: 'Select', value: 'select', icon: 'i-lucide-mouse-pointer-2', tip: 'Select: a click picks what’s under it', key: 'v' },
  { label: 'Try', value: 'try', icon: 'i-lucide-hand', tip: 'Try: a tap does what it would for a reader, logged, not run', key: 'h' },
]
