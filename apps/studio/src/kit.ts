import { createKit, defineSource } from '@curlytail/core'
import { computed, ref } from 'vue'

export interface Story {
  type?: string
  title?: string
  by?: string
  breaking?: boolean
}

const storySource = defineSource<Story>({
  id: 'story',
  fields: { title: { type: 'string' }, by: { type: 'string' }, isBreaking: { type: 'boolean' } },
  setup: ({ data }) => ({
    title: computed(() => data.value.title),
    by: computed(() => data.value.by),
    isBreaking: computed(() => data.value.breaking === true),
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
