import { offerOptional } from '../../sharedOptional'
import type { Block } from '../../types'
import Icon, { spec as iconSpec } from './Icon.vue'
import IconButton, { spec as iconButtonSpec } from './IconButton.vue'

export const iconBlock: Block = { ...iconSpec, component: Icon }

export const iconButtonBlock: Block = { ...iconButtonSpec, component: IconButton }

export { iconLibraryFor, WIDGET_ICONS } from './iconLibrary'
export { cleanSvg } from './sanitizeSvg'
export { ICON_SETS } from './sets'
export { withIcons } from '../../theme/icons'

// Shared with code built without it once the page has loaded it: before, sigil may not be there to load.
offerOptional('@curlytail/core/icon', () => import('./index'))
