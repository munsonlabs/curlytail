import { createKit, darkTheme, lightTheme } from '@curlytail/core'
import { actionsSource, storySource } from './sources.js'

/** A kit for a news feed: its data is a story, `{ id, type, title, … }`; widgets bind to `story` and `actions`. */
export const storiesKit = createKit({
  id: 'stories',
  sources: [storySource, actionsSource],
  // Light, and its dark partner, which `<Widget scheme="dark">` switches to.
  themes: [lightTheme, darkTheme],
})

export { samples } from './samples.js'
export { widgets } from './widgets/index.js'
