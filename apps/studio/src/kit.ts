import { createKit, defineSource } from '@curlytail/core'
import { computed, ref } from 'vue'

export interface Story {
  title?: string
}

const storySource = defineSource<Story>({
  id: 'story',
  fields: { title: { type: 'string' } },
  setup: ({ data }) => ({ title: computed(() => data.value.title) }),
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
