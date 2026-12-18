import { createKit } from '@curlytail/core'
import { iconBlock, iconButtonBlock } from '@curlytail/core/icon'
import { kickerBlock } from './blocks'
import { paywall } from './paywall'
import { actionsSource, appSource, storySource } from './sources'
import { heraldDarkTheme, heraldTheme } from './themes'
import { track } from './track'

export const harbourKit = createKit({
  id: 'harbour',
  sources: [storySource, actionsSource, appSource],
  blocks: [iconBlock, iconButtonBlock, kickerBlock],
  themes: [heraldTheme, heraldDarkTheme],
  icons: { base: 'lucide' },
  guard: paywall,
  track,
})

export { frontLayout, layouts } from './layouts'
export { samples } from './samples'
export { widgets } from './widgets'
