import { defineBlock } from '@curlytail/core'
import Quote, { spec as quoteSpec } from './Quote.vue'
import SectionTag, { spec as sectionTagSpec } from './SectionTag.vue'

export const quoteBlock = defineBlock({ ...quoteSpec, component: Quote })
export const sectionTagBlock = defineBlock({ ...sectionTagSpec, component: SectionTag })
