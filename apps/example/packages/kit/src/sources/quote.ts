import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'

// The words are its `quote`, else its standfirst or headline; with no `quote` and both, the headline goes above as a heading.
export const quoteSource = defineSource<Story>({
  id: 'quote',
  label: 'Quote',
  fields: {
    slug: { type: 'string', description: 'A line above it' },
    heading: { type: 'string', description: 'Its headline above the words, when they’re its standfirst' },
    text: { type: 'string', description: 'The words, without quote marks' },
    author: { type: 'string', description: 'Who said it' },
    role: { type: 'string', description: 'Who they are' },
    attribution: { type: 'string', description: '"Name, role"' },
  },
  setup: ({ data }) => {
    const author = computed(() => data.value.quoteBy ?? data.value.byline)
    return {
      slug: computed(() => data.value.slug),
      heading: computed(() => (!data.value.quote && data.value.standfirst ? data.value.headline : undefined)),
      text: computed(() => data.value.quote ?? (data.value.standfirst || data.value.headline)),
      author,
      role: computed(() => data.value.quoteRole),
      attribution: computed(() => [author.value, data.value.quoteRole].filter(Boolean).join(', ') || undefined),
    }
  },
})
