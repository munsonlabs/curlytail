import { defineApp } from '@curlytail/studio/app'
import { developmentBridge, putOnPage } from 'example-bridge'
import type { Story } from 'example-bridge'
import { editions, exampleKit, layouts, samples, widgets } from './index'
import { clipsAi, clipsSamples, clipsWebview, clipsWidgets } from './clips'
import { storyPageAi, storyPageLayouts, storyPageSamples, storyPageWebview, storyPageWidgets } from './story-page'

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
  // The AI's rules written in the kit's words, and changes to offer as a card's edited; each webview lays its own over them.
  ai: {
    guide: {
      bindPath: 'story.headline',
      truthyPath: 'story.byline',
      one: 'story',
      many: 'stories',
      widgetNames: 'a story card, a video card, a list',
      widgetNameExamples: '"Story card", "Compact row"',
    },
    changes: [
      { id: 'standfirst', title: 'Its standfirst', prompt: 'Show the standfirst under the headline, two lines at most', icon: 'i-lucide-text' },
      { id: 'section', title: 'Its section', prompt: 'Put the section above the headline as a small label', icon: 'i-lucide-tag' },
    ],
  },
  webviews: [
    {
      ...storyPageWebview,
      name: 'Story page',
      description: 'One story, read whole: its header and body, a spot an editor fills, and related stories laid out',
      icon: 'i-lucide-newspaper',
      widgets: storyPageWidgets,
      layouts: storyPageLayouts,
      samples: storyPageSamples,
      context: developmentBridge({ stories: samples }),
      ai: storyPageAi,
    },
    {
      ...clipsWebview,
      name: 'Clips',
      description: 'Short videos a reader swipes through, a rail down the right, what each is at its foot, extras up top',
      icon: 'i-lucide-clapperboard',
      widgets: clipsWidgets,
      samples: clipsSamples,
      context: developmentBridge({ stories: samples }),
      ai: clipsAi,
    },
  ],
})
