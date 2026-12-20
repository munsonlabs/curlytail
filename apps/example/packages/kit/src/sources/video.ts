import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'

export const videoSource = defineSource<Story>({
  id: 'video',
  label: 'Video',
  fields: {
    src: { type: 'string', description: 'What it plays: a file, HLS or DASH' },
    poster: { type: 'string', description: 'Its poster' },
    hasVideo: { type: 'boolean', description: 'It has something to play' },
    duration: { type: 'string', description: 'How long it runs' },
  },
  setup: ({ data }) => ({
    src: computed(() => data.value.video),
    poster: computed(() => data.value.image),
    hasVideo: computed(() => !!data.value.video),
    duration: computed(() => data.value.duration),
  }),
})
