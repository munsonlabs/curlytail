import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'

/** The blocks every widget can use, by type: each block's spec, with the component that draws it. */
export const builtinBlocks = {
  Stack: { ...stackSpec, component: Stack },
  Text: { ...textSpec, component: Text },
}
