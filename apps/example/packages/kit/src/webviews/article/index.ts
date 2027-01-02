import type { Definition } from '@curlytail/core'
import { defineWebview } from '@curlytail/studio/entry'
import type { Story } from 'example-bridge'
import { samples } from '../../samples'
import { relatedLayout, articleLayouts } from './layouts'
import { pageSource } from './source'
import { pageSpotBlock } from './spot'
import aboveRelated from './widgets/article-above-related.json'
import body from './widgets/article-body.json'
import header from './widgets/article-header.json'
import relatedCard from './widgets/related-card.json'

export const articleWidgets = [header, body, aboveRelated, relatedCard] as Definition[]

export const articleWebview = defineWebview({
  id: 'article',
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

// Whether a story opens on the article page: a news story or an opinion.
export const hasArticle = (story: Story) => story.kind === 'news' || story.kind === 'opinion'

export const articleSamples = samples.filter(hasArticle)

export { relatedLayout, articleLayouts }

export { articleAi } from './ai'
