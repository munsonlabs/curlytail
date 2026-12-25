import { createKit } from '@curlytail/core'
import { createHtmlBlock, createIframeBlock } from '@curlytail/core/embeds'
import { searchBlock } from '@curlytail/core/forms'
import { iconBlock, iconButtonBlock } from '@curlytail/core/icon'
import { carouselBlock } from '@curlytail/core/carousel'
import { videoBlock } from '@curlytail/core/video'
import { adSlotBlock, kickerBlock, sectionLabelBlock, storyBlocks } from './blocks'
import { feedReader } from './feedReader'
import { paywall } from './paywall'
import { kitSources } from './sources'
import { serifDarkTheme, serifTheme, timelineDarkTheme, timelineTheme } from './themes'
import { kitTokens } from './tokens'
import { track } from './track'

export const exampleKit = createKit({
  id: 'example',
  sources: kitSources,
  blocks: [
    ...storyBlocks,
    adSlotBlock,
    iconBlock,
    iconButtonBlock,
    kickerBlock,
    sectionLabelBlock,
    videoBlock,
    carouselBlock,
    createIframeBlock(),
    createHtmlBlock(),
    searchBlock,
  ],
  themes: [timelineTheme, timelineDarkTheme, serifTheme, serifDarkTheme],
  tokens: kitTokens,
  readers: { feed: feedReader },
  icons: { base: 'lucide' },
  guard: paywall,
  track,
})

export { frontLayout, layouts, timelineLayout } from './layouts'
export { editions, samples } from './samples'
export { widgets } from './widgets'
