import type { Block } from '../../types'
import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'

/** Editors list them, and their CSS loads, in this order. */
export const builtinBlocks: Record<string, Block> = {
  Stack: { ...stackSpec, component: Stack },
  Text: { ...textSpec, component: Text },
}
