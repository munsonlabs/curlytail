import { createKit, defineSource } from '@curlytail/core'
import { computed } from 'vue'

export interface Story {
  title?: string
}

const storySource = defineSource<Story>({
  id: 'story',
  fields: { title: { type: 'string' } },
  setup: ({ data }) => ({ title: computed(() => data.value.title) }),
})

export const studioKit = createKit({ sources: [storySource] })
