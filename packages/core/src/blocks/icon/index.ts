import type { Block } from '../../types'
import Icon, { spec as iconSpec } from './Icon.vue'
import IconButton, { spec as iconButtonSpec } from './IconButton.vue'

export const iconBlock: Block = { ...iconSpec, component: Icon }

export const iconButtonBlock: Block = { ...iconButtonSpec, component: IconButton }

export { WIDGET_ICONS } from './iconLibrary'
export { withIcons } from '../../theme/icons'
