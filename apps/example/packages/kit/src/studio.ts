import { defineStudioEntry } from '@curlytail/studio/entry'
import { developmentBridge, putOnPage } from 'example-bridge'
import type { Story } from 'example-bridge'
import { editions, exampleKit, layouts, samples, widgets } from '.'
import { clipsAi, clipsSamples, clipsWebview, clipsWidgets } from './webviews/clips'
import { articleAi, articleLayouts, articleSamples, articleWebview, articleWidgets } from './webviews/article'

export default defineStudioEntry({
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
  // A story's kind is its type, so the Samples page lists each by it.
  sampleType: (story) => (story as Story | undefined)?.kind,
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
      ...articleWebview,
      name: 'Article',
      description: 'One story, read whole: its header and body, a spot an editor fills, and related stories laid out',
      icon: 'i-lucide-newspaper',
      widgets: articleWidgets,
      layouts: articleLayouts,
      samples: articleSamples,
      context: developmentBridge({ stories: samples }),
      ai: articleAi,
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
