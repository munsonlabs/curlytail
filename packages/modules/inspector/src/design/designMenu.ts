import type { Editor } from '@curlytail/editor'
import type { BaseMenuItem } from '@curlytail/pegboard'

// Design's ⋯ ends with these, and is only these with nothing selected: the right side's other panels, and closing it.
export const designPanelItems = (editor: Editor): BaseMenuItem[] => [
  { label: 'Theme', icon: 'i-lucide-palette', kbds: ['t'], onSelect: () => editor.showPanel('theme') },
  { label: 'JSON', icon: 'i-lucide-braces', kbds: ['j'], onSelect: () => editor.showPanel('json') },
  { label: 'Close the panel', icon: 'i-lucide-x', onSelect: () => editor.shown('design') && editor.togglePanel('design') },
]
