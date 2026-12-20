import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'

// The app's own words for it, `{time}` filled in, else "4m read".
const READ_TIME = 'read_time'

const shortTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.ceil((seconds % 3600) / 60)
  return [hours > 0 && `${hours}h`, minutes > 0 && `${minutes}m`].filter(Boolean).join(' ')
}

export const readingSource = defineSource<Story>({
  id: 'reading',
  label: 'Reading',
  fields: {
    minutes: { type: 'number', description: 'Minutes to read' },
    label: { type: 'string', description: '"4m read", in the app’s words when it has them' },
  },
  setup: ({ data, context }) => {
    const seconds = computed(() => ((data.value.readSeconds ?? 0) > 0 ? data.value.readSeconds! : 0))
    return {
      minutes: computed(() => (seconds.value ? Math.ceil(seconds.value / 60) : undefined)),
      label: computed(() => {
        if (!seconds.value) return undefined
        const time = shortTime(seconds.value)
        return bridgeOf(context)?.strings[READ_TIME]?.replace(/\{time\}/g, time) ?? `${time} read`
      }),
    }
  },
})
