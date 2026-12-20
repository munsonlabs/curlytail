import { defineBlock } from '@curlytail/core'
import AdSlot, { spec as adSlotSpec } from './AdSlot.vue'
import Kicker, { spec as kickerSpec } from './Kicker.vue'
import StoryBanner, { spec as storyBannerSpec } from './StoryBanner.vue'
import StoryFeed, { spec as storyFeedSpec } from './StoryFeed.vue'
import StoryFlashes, { spec as storyFlashesSpec } from './StoryFlashes.vue'
import StoryFooter, { spec as storyFooterSpec } from './StoryFooter.vue'
import StoryHeadline, { spec as storyHeadlineSpec } from './StoryHeadline.vue'
import StoryLinks, { spec as storyLinksSpec } from './StoryLinks.vue'
import StorySponsor, { spec as storySponsorSpec } from './StorySponsor.vue'

export const kickerBlock = defineBlock({ ...kickerSpec, component: Kicker })

// The kit's first kicker, its text alone: retired for Kicker, so what's published with it still draws, but a studio
// offers Kicker for anything new and says where this is still used.
export const sectionLabelBlock = defineBlock({
  type: 'SectionLabel',
  label: 'Section label',
  icon: 'i-lucide-tag',
  group: 'Stories',
  container: false,
  props: { text: kickerSpec.props.text },
  retired: 'Kicker',
  component: Kicker,
})

export const storyBlocks = [
  defineBlock({ ...storyBannerSpec, component: StoryBanner }),
  defineBlock({ ...storyFlashesSpec, component: StoryFlashes }),
  defineBlock({ ...storyHeadlineSpec, component: StoryHeadline }),
  defineBlock({ ...storySponsorSpec, component: StorySponsor }),
  defineBlock({ ...storyLinksSpec, component: StoryLinks }),
  defineBlock({ ...storyFooterSpec, component: StoryFooter }),
  defineBlock({ ...storyFeedSpec, component: StoryFeed }),
]

// The ad slot the app fills, through its ad service: it never loads an ad script itself.
export const adSlotBlock = defineBlock({ ...adSlotSpec, component: AdSlot })
