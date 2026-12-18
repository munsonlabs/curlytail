import type { Track } from '@curlytail/core'
import type { HeraldBridge, HeraldStory } from 'harbour-bridge'

const storyOf = (data: unknown) => (data as HeraldStory | undefined)?.id

// The app's own analytics, through its bridge, whatever the widget: a story seen, a tap (and whether the paywall
// stopped it), a widget that couldn't draw.
export const track: Track = (event) => {
  if (event.type === 'error') return
  const bridge = event.context as HeraldBridge | undefined
  if (event.type === 'view') bridge?.track('story-seen', { widget: event.widget, story: storyOf(event.data) })
  else bridge?.track('story-tapped', { widget: event.widget, story: storyOf(event.data), action: event.action, blocked: event.blocked })
}
