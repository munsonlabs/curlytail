import { createContext } from 'stories-kit'
import type { Story } from 'stories-kit'
import { computed, ref } from 'vue'

// What the kit's sources and guard read of the feed: the stories saved, whether the reader subscribes, and opening one.
export function createReader(stories: readonly Story[], open: (story: Story) => void) {
  const context = createContext({
    viewArticle: (id) => {
      const story = stories.find((each) => each.id === id)
      if (story) open(story)
    },
  })
  const savedCount = computed(() => stories.filter((story) => context.saved.has(story.id)).length)
  const tab = ref<'latest' | 'saved'>('latest')
  const shown = computed(() => (tab.value === 'saved' ? stories.filter((story) => context.saved.has(story.id)) : stories))
  return { context, tab, shown, savedCount }
}
