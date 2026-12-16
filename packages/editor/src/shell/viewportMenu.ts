import { computed } from 'vue'
import { choiceItems } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { SCHEMES, WIDTHS } from '../canvas/options'
import type { Studio } from '../types'

// The width and light or dark as ⋯'s submenus, for when the viewport's own bar has folded away.
export function viewportMenu(studio: Studio) {
  return computed((): BaseMenuItem[] => [
    {
      label: 'Width',
      icon: (WIDTHS.find((each) => each.value === studio.width) ?? WIDTHS[1]!).icon,
      children: choiceItems(WIDTHS, studio.width, (value) => (studio.width = value)),
    },
    {
      label: 'Light or dark',
      icon: SCHEMES.find((each) => each.value === studio.scheme)?.icon,
      children: choiceItems(SCHEMES, studio.scheme, (value) => (studio.scheme = value)),
    },
  ])
}
