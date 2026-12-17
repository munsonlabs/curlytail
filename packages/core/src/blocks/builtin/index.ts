import type { Block } from '../../types'
import Avatar, { spec as avatarSpec } from './Avatar.vue'
import Badge, { spec as badgeSpec } from './Badge.vue'
import Box, { spec as boxSpec } from './Box.vue'
import Button, { spec as buttonSpec } from './Button.vue'
import Card, { spec as cardSpec } from './Card.vue'
import Carousel, { spec as carouselSpec } from './Carousel.vue'
import Divider, { spec as dividerSpec } from './Divider.vue'
import Grid, { spec as gridSpec } from './Grid.vue'
import Image, { spec as imageSpec } from './Image.vue'
import Link, { spec as linkSpec } from './Link.vue'
import Progress, { spec as progressSpec } from './Progress.vue'
import Rating, { spec as ratingSpec } from './Rating.vue'
import Repeat, { spec as repeatSpec } from './Repeat.vue'
import Spacer, { spec as spacerSpec } from './Spacer.vue'
import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'
import Time, { spec as timeSpec } from './Time.vue'
import NestedWidget, { spec as widgetSpec } from './NestedWidget.vue'

/** Editors list them, and their CSS loads, in this order. */
export const builtinBlocks: Record<string, Block> = {
  Stack: { ...stackSpec, component: Stack },
  Box: { ...boxSpec, component: Box },
  Card: { ...cardSpec, component: Card },
  Grid: { ...gridSpec, component: Grid },
  Carousel: { ...carouselSpec, component: Carousel },
  Repeat: { ...repeatSpec, component: Repeat },
  Text: { ...textSpec, component: Text },
  Time: { ...timeSpec, component: Time },
  Image: { ...imageSpec, component: Image },
  Avatar: { ...avatarSpec, component: Avatar },
  Badge: { ...badgeSpec, component: Badge },
  Rating: { ...ratingSpec, component: Rating },
  Progress: { ...progressSpec, component: Progress },
  Button: { ...buttonSpec, component: Button },
  Link: { ...linkSpec, component: Link },
  Spacer: { ...spacerSpec, component: Spacer },
  Divider: { ...dividerSpec, component: Divider },
  Widget: { ...widgetSpec, component: NestedWidget },
}
