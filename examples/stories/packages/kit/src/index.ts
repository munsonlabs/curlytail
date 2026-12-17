import { createKit, darkTheme, lightTheme } from '@curlytail/core'
import { quoteBlock } from './blocks'
import { paywall } from './paywall'
import { actionsSource, appSource, storySource } from './sources'

export const storiesKit = createKit({
  id: 'stories',
  sources: [storySource, actionsSource, appSource],
  blocks: [quoteBlock],
  themes: [lightTheme, darkTheme],
  guard: paywall,
})

export { samples } from './samples'
export { widgets } from './widgets'
export type { BriefingItem, StoriesContext, Story } from './types'
