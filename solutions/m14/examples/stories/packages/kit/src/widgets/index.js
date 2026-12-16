import articleCard from './article-card.json'
import briefing from './briefing.json'
import pullQuote from './pull-quote.json'

/** The widgets the feed's library is published with, in order: the first whose `match` holds draws a story. */
export const widgets = [articleCard, pullQuote, briefing]
