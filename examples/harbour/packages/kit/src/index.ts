import { createKit } from '@curlytail/core'
import { createHtmlBlock, createIframeBlock } from '@curlytail/core/embeds'
import { iconBlock, iconButtonBlock } from '@curlytail/core/icon'
import { videoBlock } from '@curlytail/core/video'
import { kickerBlock, sectionLabelBlock } from './blocks'
import { paywall } from './paywall'
import { actionsSource, appSource, storySource } from './sources'
import { heraldDarkTheme, heraldTheme } from './themes'
import { track } from './track'

export const harbourKit = createKit({
  id: 'harbour',
  sources: [storySource, actionsSource, appSource],
  blocks: [iconBlock, iconButtonBlock, kickerBlock, sectionLabelBlock, videoBlock, createIframeBlock(), createHtmlBlock()],
  themes: [heraldTheme, heraldDarkTheme],
  icons: { base: 'lucide' },
  guard: paywall,
  track,
})

export { frontLayout, layouts } from './layouts'
export { samples } from './samples'
export { widgets } from './widgets'
