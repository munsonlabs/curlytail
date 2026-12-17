import { defineApp } from '@curlytail/builds/app'
import { createContext, layouts, samples, storiesKit, widgets } from './index'
import { storyPageLayouts, storyPageParts, storyPageSamples, storyPageWidgets, withStoryPage } from './story-page'
import type { Story } from './types'

export default defineApp({
  id: 'stories',
  name: 'Stories',
  kit: storiesKit,
  samples,
  widgets,
  layouts,
  context: createContext(),
  sampleKey: (story) => (story as Story | undefined)?.id,
  webviews: [
    {
      id: 'story-page',
      name: 'Story page',
      description: 'One story, read whole: its header and body, a spot an editor fills, and related stories laid out',
      icon: 'i-lucide-newspaper',
      kit: withStoryPage(storiesKit),
      widgets: storyPageWidgets,
      layouts: storyPageLayouts,
      parts: storyPageParts,
      samples: storyPageSamples,
      context: createContext(),
    },
  ],
})
