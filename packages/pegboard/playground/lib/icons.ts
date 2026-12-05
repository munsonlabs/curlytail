import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import { PLAYGROUND_ICONS } from './playgroundIcons'

/**
 * The icons the playground draws beside pegboard's, so the page shows them without a network; and any other Lucide
 * name, as an IconPicker's typed name, from jsDelivr.
 */
export function addPlaygroundIcons() {
  addLucideIcons(PLAYGROUND_ICONS)
  addLucideIcons(lucideFromCdn('0.469.0'))
}
