import type { StoriesContext, Story } from 'stories-kit'
import { reactive, ref } from 'vue'

export function createReader(stories: readonly Story[]) {
  const opened = ref<Story>()
  const saved = reactive(new Set<string>())
  const context: StoriesContext = reactive({
    saved,
    subscriber: false,
    viewArticle: (id: string) => (opened.value = stories.find((story) => story.id === id)),
    toggleSave: (id: string) => (saved.has(id) ? saved.delete(id) : saved.add(id)),
  })
  return { context, opened }
}
