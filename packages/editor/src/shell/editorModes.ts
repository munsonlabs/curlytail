import { choiceItems } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'

export type EditorMode = 'simple' | 'full'

export const EDITOR_MODES: { value: EditorMode; label: string }[] = [
  { value: 'simple', label: 'Simple' },
  { value: 'full', label: 'Full' },
]

export const editorModeItem = (mode: EditorMode, choose: (mode: EditorMode) => void): BaseMenuItem => ({
  label: 'Editor mode',
  icon: 'i-lucide-sliders-horizontal',
  children: choiceItems(EDITOR_MODES, mode, choose),
})
