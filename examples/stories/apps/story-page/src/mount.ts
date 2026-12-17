import { createApp } from 'vue'
import type { StoriesContext } from 'stories-kit'
import App from './App.vue'

export interface StoryPageOptions {
  install?: string
  library?: string
  app?: Pick<StoriesContext, 'share' | 'close'>
}

// Into any page of the app's own: its parts read from the studio its install names, sharing and closing as `app` says.
export const mountStoryPage = (element: string | Element, options: StoryPageOptions = {}) => createApp(App, { ...options }).mount(element)
