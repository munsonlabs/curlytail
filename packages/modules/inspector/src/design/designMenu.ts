import type { Studio } from '@curlytail/editor'
import type { BaseMenuItem } from '@curlytail/pegboard'

// Design's ⋯ ends with these, and is only these with nothing selected: the right side's other panels, and closing it.
export const designPanelItems = (studio: Studio): BaseMenuItem[] => [
  { label: 'Theme', icon: 'i-lucide-palette', kbds: ['t'], onSelect: () => studio.showPanel('theme') },
  { label: 'JSON', icon: 'i-lucide-braces', kbds: ['j'], onSelect: () => studio.showPanel('json') },
  { label: 'Close the panel', icon: 'i-lucide-x', onSelect: () => studio.shown('design') && studio.togglePanel('design') },
]
