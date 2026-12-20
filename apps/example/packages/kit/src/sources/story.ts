import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'

const siteOf = (address: string | undefined) => {
  try {
    return address ? new URL(address).hostname.replace(/^www\./, '') : undefined
  } catch {
    return undefined
  }
}

export const storySource = defineSource<Story>({
  id: 'story',
  label: 'Story',
  fields: {
    kind: { type: 'string', description: 'What kind of story: news, live, video, gallery…' },
    headline: { type: 'string', description: 'Headline' },
    standfirst: { type: 'string', description: 'The line under the headline' },
    body: { type: 'string', description: 'The story itself' },
    section: { type: 'string', description: 'Section' },
    kicker: { type: 'string', description: 'The strip across the top of its card' },
    promo: { type: 'string', description: 'A line over its card' },
    byline: { type: 'string', description: 'Who wrote it' },
    image: { type: 'string', description: 'Lead image' },
    publishedAt: { type: 'string', description: 'When it was published, as an ISO date' },
    video: { type: 'string', description: 'A video’s address' },
    embed: { type: 'string', description: 'The page a webcam or map embeds' },
    html: { type: 'string', description: 'A notice’s HTML, cleaned when it’s drawn' },
    tides: { type: 'string', description: 'Where today’s tide times are fetched from' },
    endpoint: { type: 'string', description: 'Where a feed or live updates are fetched from' },
    href: { type: 'string', description: 'Where it lives on the web, or where its link goes' },
    isExternal: { type: 'boolean', description: 'It links out of the app, rather than to a story' },
    source: { type: 'string', description: 'Where a link’s story comes from' },
    linkHost: { type: 'string', description: 'The site a link goes to; none when the story hides it' },
    style: { type: 'string', description: 'How a strip of stories is drawn: video' },
    classes: { type: 'list', description: 'Its editors’ classes, layout-image-large and the like', item: { type: 'string' } },
    feed: { type: 'string', description: 'The feed it came from' },
    isLive: { type: 'boolean', description: 'Live coverage, still being updated' },
    isOpinion: { type: 'boolean', description: 'An opinion piece' },
    isLocked: { type: 'boolean', description: 'For subscribers only' },
    isSaved: { type: 'boolean', description: 'The reader saved it' },
    isRead: { type: 'boolean', description: 'The reader opened it' },
    isFirst: { type: 'boolean', description: 'The first of its kind on the page' },
  },
  setup: ({ data, context }) => ({
    kind: computed(() => data.value.kind),
    headline: computed(() => data.value.headline),
    standfirst: computed(() => data.value.standfirst),
    body: computed(() => data.value.body),
    section: computed(() => data.value.section),
    kicker: computed(() => data.value.kicker),
    promo: computed(() => data.value.promo),
    byline: computed(() => data.value.byline),
    image: computed(() => data.value.image),
    publishedAt: computed(() => data.value.publishedAt),
    video: computed(() => data.value.video),
    embed: computed(() => data.value.embed),
    html: computed(() => data.value.html),
    tides: computed(() => data.value.tides),
    endpoint: computed(() => data.value.endpoint),
    href: computed(() => data.value.link ?? data.value.page),
    isExternal: computed(() => !!data.value.link),
    source: computed(() => data.value.source),
    linkHost: computed(() => (data.value.hideLink ? undefined : siteOf(data.value.link))),
    style: computed(() => data.value.style),
    classes: computed(() => data.value.classes ?? []),
    feed: computed(() => data.value.feed),
    isLive: computed(() => data.value.kind === 'live'),
    isOpinion: computed(() => data.value.kind === 'opinion'),
    isLocked: computed(() => data.value.locked === true),
    isSaved: computed(() => bridgeOf(context)?.saved.has(data.value.id) ?? false),
    isRead: computed(() => bridgeOf(context)?.read.has(data.value.id) ?? false),
    isFirst: computed(() => bridgeOf(context)?.stories.find((story) => story.kind === data.value.kind)?.id === data.value.id),
  }),
})
