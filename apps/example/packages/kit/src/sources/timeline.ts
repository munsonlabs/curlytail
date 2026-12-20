import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'

// Where on the page the widget is, rather than what its story is.
export const timelineSource = defineSource<Story>({
  id: 'timeline',
  label: 'Timeline',
  fields: {
    position: { type: 'number', description: 'Which it is on the page, from 1' },
    count: { type: 'number', description: 'How many stories the page has' },
    isFirst: { type: 'boolean', description: 'The first on the page' },
    isLast: { type: 'boolean', description: 'The last on the page' },
    isSaved: { type: 'boolean', description: 'Drawn among the reader’s saved stories' },
  },
  setup: ({ data, index, context }) => {
    const count = computed(() => bridgeOf(context)?.stories.length ?? 0)
    return {
      position: computed(() => index.value + 1),
      count,
      isFirst: computed(() => index.value === 0),
      isLast: computed(() => index.value === count.value - 1),
      isSaved: computed(() => data.value.feed === 'saved'),
    }
  },
})
