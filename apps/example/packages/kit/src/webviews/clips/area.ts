import { createRegionBlock } from '@curlytail/core'

// What an editor may put in a clip's areas, so they stay a clip's overlay: a Stack of them for anything laid out.
export const clipAreaBlock = {
  ...createRegionBlock({
    type: 'ClipArea',
    accepts: ['Text', 'Button', 'IconButton', 'Avatar', 'Badge', 'Icon', 'Image', 'Link', 'Time', 'Stack'],
  }),
  label: 'Clip area',
  icon: 'i-lucide-square-dashed',
  group: 'Clips',
}
