import type { Guard } from '@curlytail/core'
import type { Bridge, StoryKind, Story } from 'example-bridge'
import { isStory } from '../feed/isStory'

// What a reader may do with a story they can't read yet: none of it is the story itself.
const FREE = new Set(['actions.share', 'actions.toggleSave', 'actions.unsave', 'topic.toggleFollow', 'topic.followTerm', 'labels.openSponsor'])

// The kinds the app opens on a screen of its own, the article page among them; a podcast or a link out has none.
const OWN_SCREEN = new Set<StoryKind>(['news', 'opinion', 'live', 'video', 'gallery', 'photo', 'event'])

// Asked before every tap, so no widget, however it's edited, gives a locked story to a reader who doesn't subscribe.
// One with a screen of its own stays shut; one with none asks the app, which shows its paywall and says whether the
// reader may go on. A tap on another story (a related row) is guarded by that story's lock.
export const paywall: Guard = ({ action, arg, data, context }) => {
  const story = isStory(arg) ? arg : (data as Story | undefined)
  const bridge = context as Bridge | undefined
  if (story?.locked !== true || bridge?.subscriber === true || FREE.has(action) || action.startsWith('state.')) return true
  if (!story.link && OWN_SCREEN.has(story.kind)) return false
  return bridge ? bridge.mayView(story.id).then((answer) => answer === true) : false
}
