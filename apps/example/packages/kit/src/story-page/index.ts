import type { Definition } from '@curlytail/core'
import { defineWebview } from '@curlytail/sdk/api'
import type { Story } from 'example-bridge'
import { samples } from '../samples'
import { relatedLayout, storyPageLayouts } from './layouts'
import { pageSource } from './source'
import { pageSpotBlock } from './spot'
import aboveRelated from './widgets/story-page-above-related.json'
import body from './widgets/story-page-body.json'
import header from './widgets/story-page-header.json'
import relatedCard from './widgets/related-card.json'

export const storyPageWidgets = [header, body, aboveRelated, relatedCard] as Definition[]

export const storyPageWebview = defineWebview({
  id: 'story-page',
  sources: [pageSource],
  blocks: [pageSpotBlock],
  parts: {
    header: header.id,
    body: body.id,
    aboveRelated: aboveRelated.id,
    related: { layout: relatedLayout.id },
    // Drawn by the related layout's slots, never matched, so the page loads it by name.
    relatedCard: relatedCard.id,
  },
})

// Whether a story opens on the story page: a news story or an opinion.
export const hasStoryPage = (story: Story) => story.kind === 'news' || story.kind === 'opinion'

export const storyPageSamples = samples.filter(hasStoryPage)

export { relatedLayout, storyPageLayouts }

export { storyPageAi } from './ai'
