import type { Definition } from '@curlytail/core'
import articleCard from './article-card.json'
import briefing from './briefing.json'
import pullQuote from './pull-quote.json'

// In order: the first whose `match` holds draws a story.
export const widgets = [articleCard, pullQuote, briefing] as Definition[]
