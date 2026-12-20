import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'

export const podcastSource = defineSource<Story>({
  id: 'podcast',
  label: 'Podcast',
  fields: {
    show: { type: 'string', description: 'The show it’s from' },
    duration: { type: 'string', description: 'How long it runs' },
    artwork: { type: 'string', description: 'Its artwork' },
    isPlaying: { type: 'boolean', description: 'Playing in the app’s player' },
    togglePlay: { type: 'action', description: 'Play it, or pause it' },
  },
  setup: ({ data, context }) => {
    const isPlaying = computed(() => bridgeOf(context)?.playing === data.value.id)
    return {
      show: computed(() => data.value.show),
      duration: computed(() => data.value.duration),
      artwork: computed(() => data.value.image),
      isPlaying,
      togglePlay() {
        bridgeOf(context)?.track(isPlaying.value ? 'audio-paused' : 'audio-played', { story: data.value.id })
        bridgeOf(context)?.play(data.value.id)
      },
    }
  },
})
