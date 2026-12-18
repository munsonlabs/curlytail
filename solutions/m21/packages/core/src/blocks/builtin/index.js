import Button, { spec as buttonSpec } from './Button.vue'
import Card, { spec as cardSpec } from './Card.vue'
import Repeat, { spec as repeatSpec } from './Repeat.vue'
import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'
import WidgetBlock, { spec as widgetSpec } from './Widget.vue'

/** The blocks every widget can use, by type: each block's spec, with the component that draws it. */
export const builtinBlocks = {
  Button: { ...buttonSpec, component: Button },
  Card: { ...cardSpec, component: Card },
  Repeat: { ...repeatSpec, component: Repeat },
  Stack: { ...stackSpec, component: Stack },
  Text: { ...textSpec, component: Text },
  Widget: { ...widgetSpec, component: WidgetBlock },
}
