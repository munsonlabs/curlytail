import type { Block } from '../../types'
import Box, { spec as boxSpec } from './Box.vue'
import Button, { spec as buttonSpec } from './Button.vue'
import Card, { spec as cardSpec } from './Card.vue'
import Divider, { spec as dividerSpec } from './Divider.vue'
import Image, { spec as imageSpec } from './Image.vue'
import Link, { spec as linkSpec } from './Link.vue'
import Repeat, { spec as repeatSpec } from './Repeat.vue'
import Spacer, { spec as spacerSpec } from './Spacer.vue'
import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'

/** Editors list them, and their CSS loads, in this order. */
export const builtinBlocks: Record<string, Block> = {
  Stack: { ...stackSpec, component: Stack },
  Box: { ...boxSpec, component: Box },
  Card: { ...cardSpec, component: Card },
  Repeat: { ...repeatSpec, component: Repeat },
  Text: { ...textSpec, component: Text },
  Image: { ...imageSpec, component: Image },
  Button: { ...buttonSpec, component: Button },
  Link: { ...linkSpec, component: Link },
  Spacer: { ...spacerSpec, component: Spacer },
  Divider: { ...dividerSpec, component: Divider },
}
