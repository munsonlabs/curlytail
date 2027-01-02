import type { Track } from '@curlytail/core'
import type { Bridge, Story } from 'example-bridge'
import { isStory } from '../feed/isStory'

const storyIdOf = (data: unknown) => (data as Story | undefined)?.id

// The app's own analytics, through its bridge, whatever the widget: a story seen, a tap (and whether the paywall
// stopped it, then the paywall hit, for the story it was on). A widget that couldn't draw isn't the reader's doing.
export const track: Track = (event) => {
  if (event.type === 'error') return
  const bridge = event.context as Bridge | undefined
  if (event.type === 'view') return bridge?.track('story-seen', { widget: event.widget, story: storyIdOf(event.data) })
  bridge?.track('story-tapped', { widget: event.widget, story: storyIdOf(event.data), action: event.action, blocked: event.blocked })
  if (event.blocked) bridge?.track('paywall-hit', { story: isStory(event.arg) ? event.arg.id : storyIdOf(event.data) })
}
