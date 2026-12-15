import { createKit, defineSource } from '@curlytail/core'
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

export const studioKit = createKit({ sources: [storySource, topicSource] })
