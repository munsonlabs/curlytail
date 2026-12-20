import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { timeAgo } from './timeAgo'

export const liveSource = defineSource<Story>({
  id: 'live',
  label: 'Live',
  fields: {
    isLive: { type: 'boolean', description: 'Still being updated' },
    updates: {
      type: 'list',
      description: 'Its posts, newest first',
      item: { type: 'object', fields: { clock: { type: 'string' }, text: { type: 'string' }, time: { type: 'string' } } },
    },
    count: { type: 'number', description: 'How many posts' },
    lastUpdated: { type: 'string', description: '"Updated 4 minutes ago"' },
  },
  setup: ({ data }) => {
    const updates = computed(() =>
      [...(data.value.updates ?? [])]
        .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
        .map((update) => ({ ...update, clock: new Date(update.time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) })),
    )
    return {
      isLive: computed(() => data.value.live !== false),
      updates,
      count: computed(() => updates.value.length),
      lastUpdated: computed(() => updates.value[0] && `Updated ${timeAgo(updates.value[0].time, 1)}`),
    }
  },
})
