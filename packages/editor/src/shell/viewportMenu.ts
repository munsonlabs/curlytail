import { computed } from 'vue'
import { choiceItems } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { SCHEMES, WIDTHS, widthChoices } from '../canvas/options'
import type { Editor } from '../types'

// The width and light or dark as ⋯'s submenus, for when the viewport's own bar has folded away.
export function viewportMenu(editor: Editor) {
  return computed((): BaseMenuItem[] => {
    const widths = widthChoices(editor)
    return [
      {
        label: 'Width',
        icon: (widths.find((each) => each.value === editor.width) ?? WIDTHS[1]!).icon,
        children: choiceItems(widths, editor.width, (value) => (editor.width = value)),
      },
      {
        label: 'Light or dark',
        icon: SCHEMES.find((each) => each.value === editor.scheme)?.icon,
        children: choiceItems(SCHEMES, editor.scheme, (value) => (editor.scheme = value)),
      },
    ]
  })
}
