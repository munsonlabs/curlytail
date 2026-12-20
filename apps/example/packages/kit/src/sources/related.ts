import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'
import { STORY_ITEM } from './items'

export const relatedSource = defineSource<Story>({
  id: 'related',
  label: 'Related',
  fields: {
    stories: { type: 'list', description: 'The stories it names, of those the page has', item: STORY_ITEM },
    hasRelated: { type: 'boolean', description: 'It has a related story' },
  },
  setup: ({ data, context }) => {
    const stories = computed(() => (data.value.related ?? []).flatMap((id) => bridgeOf(context)?.stories.find((story) => story.id === id) ?? []))
    return { stories, hasRelated: computed(() => stories.value.length > 0) }
  },
})
