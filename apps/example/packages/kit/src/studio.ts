import { defineApp } from '@curlytail/studio/app'
import { developmentBridge, putOnPage } from 'example-bridge'
import type { Story } from 'example-bridge'
import { editions, exampleKit, layouts, samples, widgets } from './index'
import { clipsParts, clipsSamples, clipsWidgets, withClips } from './clips'
import { storyPageLayouts, storyPageParts, storyPageSamples, storyPageWidgets, withStoryPage } from './story-page'

export default defineApp({
  id: 'example',
  name: 'Example',
  kit: exampleKit,
  samples,
  widgets,
  layouts,
  // The studio has no native side: a pretend one with the samples and editions, so a group, a strip and an edition card
  // draw, a tap saving on the page and opening nothing; on the page, as the app's own is, for what reads it there.
  context: putOnPage(developmentBridge({ stories: samples, editions })),
  sampleKey: (story) => (story as Story | undefined)?.id,
  webviews: [
    {
      id: 'story-page',
      name: 'Story page',
      description: 'One story, read whole: its header and body, a spot an editor fills, and related stories laid out',
      icon: 'i-lucide-newspaper',
      kit: withStoryPage(exampleKit),
      widgets: storyPageWidgets,
      layouts: storyPageLayouts,
      parts: storyPageParts,
      samples: storyPageSamples,
      context: developmentBridge({ stories: samples }),
    },
    {
      id: 'clips',
      name: 'Clips',
      description: 'Short videos a reader swipes through, a rail down the right, what each is at its foot, extras up top',
      icon: 'i-lucide-clapperboard',
      kit: withClips(exampleKit),
      widgets: clipsWidgets,
      parts: clipsParts,
      samples: clipsSamples,
      context: developmentBridge({ stories: samples }),
    },
  ],
})
