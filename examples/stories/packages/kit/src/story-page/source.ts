import { defineSource } from '@curlytail/core'
import { computed } from 'vue'
import type { StoriesContext, Story } from '../types'

const pageOf = (context: unknown) => context as StoriesContext | undefined

// The reader's choices are the page's context's, so every part of one page shares them and a new page starts afresh.
export const pageSource = defineSource<Story>({
  id: 'page',
  label: 'Page',
  fields: {
    largeText: { type: 'boolean', description: 'The reader asked for larger text' },
    toggleText: { type: 'action', description: 'Switch between the usual text size and larger text' },
    share: { type: 'action', description: "Share the story, with the app's own share sheet" },
    close: { type: 'action', description: 'Close the page, back to the app' },
  },
  setup: ({ data, context }) => ({
    largeText: computed(() => pageOf(context)?.largeText === true),
    toggleText: () => {
      const page = pageOf(context)
      if (page) page.largeText = !page.largeText
    },
    share: () => pageOf(context)?.share?.(data.value.id),
    close: () => pageOf(context)?.close?.(),
  }),
})
