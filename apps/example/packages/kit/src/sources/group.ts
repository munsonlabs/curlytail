import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'
import { STORY_ITEM } from './items'

// What a group, a catch-up strip or a carousel holds: carried in it, or picked from the page's stories by id, in order.
export const groupSource = defineSource<Story>({
  id: 'group',
  label: 'Group',
  fields: {
    stories: { type: 'list', description: 'The stories, each drawn by its own widget, or alike in a strip', item: STORY_ITEM },
    hasStories: { type: 'boolean', description: 'It holds a story' },
    count: { type: 'number', description: 'How many it holds' },
    isSwipeable: { type: 'boolean', description: 'Swiped only, with no previous and next' },
    hasControls: { type: 'boolean', description: 'A carousel with a dot a story under it' },
  },
  setup: ({ data, context }) => {
    const stories = computed(
      () => data.value.stories ?? (data.value.ids ?? []).flatMap((id) => bridgeOf(context)?.stories.find((story) => story.id === id) ?? []),
    )
    return {
      stories,
      hasStories: computed(() => stories.value.length > 0),
      count: computed(() => stories.value.length),
      isSwipeable: computed(() => data.value.swipeable === true),
      hasControls: computed(() => data.value.controls === true),
    }
  },
})
