import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed, reactive } from 'vue'

// Kept by the page's context, so every part of one page shares it, and a new page starts afresh.
const choices = new WeakMap<object, { largeText: boolean }>()

function choicesOf(context: unknown) {
  if (!context || typeof context !== 'object') return reactive({ largeText: false })
  if (!choices.has(context)) choices.set(context, reactive({ largeText: false }))
  return choices.get(context)!
}

export const pageSource = defineSource<Story>({
  id: 'page',
  label: 'Page',
  fields: {
    largeText: { type: 'boolean', description: 'The reader asked for larger text' },
    toggleText: { type: 'action', description: 'Switch between the usual text size and larger text' },
  },
  setup: ({ context }) => {
    const page = choicesOf(context)
    return {
      largeText: computed(() => page.largeText),
      toggleText: () => (page.largeText = !page.largeText),
    }
  },
})
