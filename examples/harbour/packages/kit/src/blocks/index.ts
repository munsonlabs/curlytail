import { defineBlock } from '@curlytail/core'
import Kicker, { spec as kickerSpec } from './Kicker.vue'

export const kickerBlock = defineBlock({ ...kickerSpec, component: Kicker })
