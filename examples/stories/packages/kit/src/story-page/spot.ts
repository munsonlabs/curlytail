import { createRegionBlock } from '@curlytail/core'

// What an editor may put in the page's spot, so the page stays the story page: a Stack of them for anything laid out.
export const pageSpotBlock = {
  ...createRegionBlock({ type: 'PageSpot', accepts: ['Text', 'Image', 'Button', 'Link', 'Badge', 'Card', 'Stack', 'Icon'] }),
  label: 'Page spot',
  icon: 'i-lucide-square-dashed',
  group: 'Story page',
}
