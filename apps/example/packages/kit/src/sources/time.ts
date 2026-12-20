import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { timeAgo } from './timeAgo'

const HOUR = 3_600_000

export const timeSource = defineSource<Story>({
  id: 'time',
  label: 'Time',
  fields: {
    at: { type: 'string', description: 'When it was published, for a Time block' },
    ago: { type: 'string', description: '"2 hours ago", or a short date after a week' },
    date: { type: 'string', description: 'The full date and time' },
    isRecent: { type: 'boolean', description: 'Published in the last hour' },
  },
  setup: ({ data }) => {
    const at = computed(() => (data.value.publishedAt && !Number.isNaN(Date.parse(data.value.publishedAt)) ? data.value.publishedAt : undefined))
    return {
      at,
      ago: computed(() => at.value && timeAgo(at.value)),
      date: computed(() => at.value && new Date(at.value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })),
      isRecent: computed(() => !!at.value && Date.now() - Date.parse(at.value) < HOUR),
    }
  },
})
