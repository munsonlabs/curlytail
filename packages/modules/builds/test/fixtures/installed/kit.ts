import { createKit, defineSource, defineTheme } from '@curlytail/core'
import { computed, ref } from 'vue'

export interface RelatedStory {
  title?: string
  href?: string
}

export interface Story {
  type?: string
  title?: string
  by?: string
  breaking?: boolean
  related?: RelatedStory[]
}

const storySource = defineSource<Story>({
  id: 'story',
  fields: {
    title: { type: 'string' },
    by: { type: 'string' },
    isBreaking: { type: 'boolean' },
    related: { type: 'list', item: { type: 'object', fields: { title: { type: 'string' }, href: { type: 'string' } } } },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value.title),
    by: computed(() => data.value.by),
    isBreaking: computed(() => data.value.breaking === true),
    related: computed(() => data.value.related ?? []),
  }),
})

const topicSource = defineSource({
  id: 'topic',
  fields: { followed: { type: 'boolean' }, toggleFollow: { type: 'action' } },
  setup: () => {
    const followed = ref(false)
    return { followed, toggleFollow: () => (followed.value = !followed.value) }
  },
})

export const studioTheme = defineTheme({
  id: 'studio',
  label: 'Studio',
  dark: 'studio-night',
  values: { accent: '#0f766e', surface: '#eef6f5', 'card-radius': 'var(--w-radius-sm)' },
})

export const studioNightTheme = defineTheme({
  id: 'studio-night',
  label: 'Studio night',
  values: {
    bg: '#0b1620',
    surface: '#132532',
    text: '#e6f1f0',
    muted: '#8fa3ad',
    accent: '#2dd4bf',
    'accent-contrast': '#042f2e',
    border: '#24394a',
  },
})

export const studioKit = createKit({ sources: [storySource, topicSource], themes: [studioTheme, studioNightTheme] })
