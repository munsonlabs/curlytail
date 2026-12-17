import { reactive } from 'vue'
import type { StoriesContext } from './types'

// The studio gives none, so every widget there draws and taps as it would on a page; an app gives its own.
export function createContext(app: Partial<StoriesContext> = {}): StoriesContext {
  const saved = app.saved ?? reactive(new Set<string>())
  return reactive({
    subscriber: false,
    ...app,
    saved,
    viewArticle: app.viewArticle ?? (() => {}),
    toggleSave:
      app.toggleSave ??
      ((id: string) => {
        if (!saved.delete(id)) saved.add(id)
      }),
  })
}
