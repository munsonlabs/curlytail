import { defineContextSource, defineSource } from '@curlytail/core'
import type { HeraldBridge, HeraldStory } from 'harbour-bridge'
import { computed } from 'vue'

const bridgeOf = (context: unknown) => context as HeraldBridge | undefined

export const storySource = defineSource<HeraldStory>({
  id: 'story',
  label: 'Story',
  fields: {
    headline: { type: 'string', description: 'Headline' },
    standfirst: { type: 'string', description: 'The line under the headline' },
    body: { type: 'string', description: 'The story itself' },
    section: { type: 'string', description: 'Section' },
    byline: { type: 'string', description: 'Who wrote it' },
    image: { type: 'string', description: 'Lead image' },
    publishedAt: { type: 'string', description: 'When it was published, as an ISO date' },
    video: { type: 'string', description: 'A video’s address' },
    embed: { type: 'string', description: 'The page a webcam or map embeds' },
    html: { type: 'string', description: 'A notice’s HTML, cleaned when it’s drawn' },
    tides: { type: 'string', description: 'Where today’s tide times are fetched from' },
    isLive: { type: 'boolean', description: 'Live coverage, still being updated' },
    isOpinion: { type: 'boolean', description: 'An opinion piece' },
    isLocked: { type: 'boolean', description: 'For subscribers only' },
    isSaved: { type: 'boolean', description: 'The reader saved it' },
  },
  setup: ({ data, context }) => ({
    headline: computed(() => data.value.headline),
    standfirst: computed(() => data.value.standfirst),
    body: computed(() => data.value.body),
    section: computed(() => data.value.section),
    byline: computed(() => data.value.byline),
    image: computed(() => data.value.image),
    publishedAt: computed(() => data.value.publishedAt),
    video: computed(() => data.value.video),
    embed: computed(() => data.value.embed),
    html: computed(() => data.value.html),
    tides: computed(() => data.value.tides),
    isLive: computed(() => data.value.kind === 'live'),
    isOpinion: computed(() => data.value.kind === 'opinion'),
    isLocked: computed(() => data.value.locked === true),
    isSaved: computed(() => bridgeOf(context)?.saved.has(data.value.id) ?? false),
  }),
})

export const actionsSource = defineSource<HeraldStory>({
  id: 'actions',
  label: 'Actions',
  fields: {
    open: { type: 'action', description: 'Open the story' },
    toggleSave: { type: 'action', description: 'Save or unsave the story' },
  },
  setup: ({ data, context }) => ({
    open: () => bridgeOf(context)?.openStory(data.value.id),
    toggleSave: () => bridgeOf(context)?.toggleSave(data.value.id),
  }),
})

export const appSource = defineContextSource({
  label: 'App',
  fields: {
    subscriber: { type: 'boolean', description: 'The reader subscribes' },
    publication: { type: 'string', description: "Which of the Herald's editions: its library" },
  },
})
