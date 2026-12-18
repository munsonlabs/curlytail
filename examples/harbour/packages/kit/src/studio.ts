import { defineApp } from '@curlytail/builds/app'
import { developmentBridge } from 'harbour-bridge'
import type { HeraldStory } from 'harbour-bridge'
import { harbourKit, layouts, samples, widgets } from './index'
import { storyPageParts, storyPageWidgets } from './story-page'

export default defineApp({
  id: 'harbour',
  name: 'Harbour Herald',
  kit: harbourKit,
  samples,
  widgets,
  layouts,
  // The studio has no native side: a tap there saves on the page and opens nothing, as the app's development bridge does.
  context: developmentBridge(),
  sampleKey: (story) => (story as HeraldStory | undefined)?.id,
  webviews: [
    {
      id: 'story-page',
      name: 'Story page',
      description: 'One story, read whole: its kicker, headline, byline and Save, then the story itself',
      icon: 'i-lucide-newspaper',
      kit: harbourKit,
      widgets: storyPageWidgets,
      layouts: [],
      parts: storyPageParts,
      samples: samples.filter((story) => story.kind === 'news' || story.kind === 'opinion'),
      context: developmentBridge(),
    },
  ],
})
