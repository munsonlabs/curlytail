import { createKit, darkTheme, lightTheme } from '@curlytail/core'
import { iconBlock } from '@curlytail/core/icon'
import { quoteBlock, sectionTagBlock } from './blocks'
import { storiesIcons } from './icons'
import { paywall } from './paywall'
import { actionsSource, appSource, storySource } from './sources'

export const storiesKit = createKit({
  id: 'stories',
  sources: [storySource, actionsSource, appSource],
  blocks: [iconBlock, sectionTagBlock, quoteBlock],
  themes: [lightTheme, darkTheme],
  icons: storiesIcons,
  guard: paywall,
})

export { createContext } from './bridge'
export { homeLayout, layouts } from './layouts'
export { samples } from './samples'
export { widgets } from './widgets'
export type { BriefingItem, StoriesContext, Story } from './types'
