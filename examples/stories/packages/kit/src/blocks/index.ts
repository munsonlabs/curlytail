import { defineBlock } from '@curlytail/core'
import Quote, { spec as quoteSpec } from './Quote.vue'

export const quoteBlock = defineBlock({ ...quoteSpec, component: Quote })
