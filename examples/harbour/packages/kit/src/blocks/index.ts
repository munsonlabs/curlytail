import { defineBlock } from '@curlytail/core'
import Kicker, { spec as kickerSpec } from './Kicker.vue'

export const kickerBlock = defineBlock({ ...kickerSpec, component: Kicker })

// The Herald's first kicker, its text alone: retired for Kicker, so what's published with it still draws, but a studio
// offers Kicker for anything new and says where this is still used.
export const sectionLabelBlock = defineBlock({
  type: 'SectionLabel',
  label: 'Section label',
  icon: 'i-lucide-tag',
  group: 'Herald',
  container: false,
  props: { text: kickerSpec.props.text },
  retired: 'Kicker',
  component: Kicker,
})
