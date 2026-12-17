import { defineContextSource, defineSource } from '@curlytail/core'
import { computed } from 'vue'
import { timeAgo } from './timeAgo'
import type { StoriesContext, Story } from './types'

const appOf = (context: unknown) => context as StoriesContext | undefined

export const storySource = defineSource<Story>({
  id: 'story',
  label: 'Story',
  fields: {
    title: { type: 'string', description: 'Headline' },
    summary: { type: 'string', description: 'Summary' },
    section: { type: 'string', description: 'Section' },
    image: { type: 'string', description: 'Lead image' },
    ago: { type: 'string', description: 'When it was published: "12m ago"' },
    quote: { type: 'string', description: "A quote story's words" },
    by: { type: 'string', description: 'Who said it' },
    items: { type: 'list', description: "A briefing's items", item: { type: 'object', fields: { title: { type: 'string' } } } },
    highlight: { type: 'object', description: "A briefing's highlight: a story of its own, drawn by the widget it matches" },
    isBreaking: { type: 'boolean', description: 'Breaking news' },
    isPremium: { type: 'boolean', description: 'For subscribers only' },
    isSaved: { type: 'boolean', description: 'The reader saved it' },
  },
  setup: ({ data, context }) => ({
    title: computed(() => data.value.title),
    summary: computed(() => data.value.summary),
    section: computed(() => data.value.section),
    image: computed(() => data.value.image),
    ago: computed(() => (data.value.published ? timeAgo(data.value.published) : '')),
    quote: computed(() => data.value.quote),
    by: computed(() => data.value.by),
    items: computed(() => data.value.items ?? []),
    highlight: computed(() => data.value.highlight),
    isBreaking: computed(() => data.value.breaking === true),
    isPremium: computed(() => data.value.premium === true),
    isSaved: computed(() => appOf(context)?.saved.has(data.value.id) ?? false),
  }),
})

export const actionsSource = defineSource<Story>({
  id: 'actions',
  label: 'Actions',
  fields: {
    open: { type: 'action', description: 'Open the story' },
    toggleSave: { type: 'action', description: 'Save or unsave the story' },
  },
  setup: ({ data, context }) => ({
    open: () => appOf(context)?.viewArticle(data.value.id),
    toggleSave: () => appOf(context)?.toggleSave(data.value.id),
  }),
})

export const appSource = defineContextSource({
  label: 'App',
  fields: {
    subscriber: { type: 'boolean', description: 'The reader subscribes' },
    edition: { type: 'string', description: 'Which edition: uk, us or au' },
    homeTest: { type: 'string', description: 'The home page test the reader is in: a or b' },
  },
})
