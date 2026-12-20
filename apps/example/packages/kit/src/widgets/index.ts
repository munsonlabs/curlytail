import type { Definition } from '@curlytail/core'
import { starterComponents } from '@curlytail/core/starter'
import { components } from '../components'
import advert from './advert.json'
import articleCard from './article-card.json'
import carousel from './carousel.json'
import catchUp from './catch-up.json'
import edition from './edition.json'
import eventCard from './event-card.json'
import externalLink from './external-link.json'
import feed from './feed.json'
import follow from './follow.json'
import galleryCard from './gallery-card.json'
import group from './group.json'
import iframe from './iframe.json'
import inlineHtml from './inline-html.json'
import liveBlog from './live-blog.json'
import liveUpdates from './live-updates.json'
import mediaFrame from './media-frame.json'
import noticeCard from './notice-card.json'
import opinionCard from './opinion-card.json'
import podcastRow from './podcast-row.json'
import pullQuote from './pull-quote.json'
import search from './search.json'
import sectionHeader from './section-header.json'
import socialPost from './social-post.json'
import storefront from './storefront.json'
import term from './term.json'
import tideTimes from './tide-times.json'
import videoTile from './video-tile.json'
import webcamCard from './webcam-card.json'

// In order: the first whose `match` holds draws a story. The components go last: a published index lists each without
// a match, which a reader's page would take as holding for any story.
export const widgets = [
  ...([
    articleCard,
    opinionCard,
    liveBlog,
    liveUpdates,
    videoTile,
    webcamCard,
    noticeCard,
    tideTimes,
    galleryCard,
    podcastRow,
    eventCard,
    pullQuote,
    sectionHeader,
    externalLink,
    term,
    follow,
    search,
    group,
    catchUp,
    carousel,
    feed,
    edition,
    storefront,
    iframe,
    inlineHtml,
    socialPost,
    advert,
  ] as Definition[]),
  ...starterComponents,
  ...components,
  mediaFrame as Definition,
]
