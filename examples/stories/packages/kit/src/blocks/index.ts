import type { Block } from '@curlytail/core'
import Quote, { spec as quoteSpec } from './Quote.vue'

export const quoteBlock: Block = { ...quoteSpec, component: Quote }
