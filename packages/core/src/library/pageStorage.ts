import type { IndexCache } from '../types'

// The page's localStorage as a loader's cache; nothing where the page has none, or refuses it, as either throws.
export const pageStorage: IndexCache = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key, text) => {
    try {
      localStorage.setItem(key, text)
    } catch {
      // A full or refused storage only means the next visit waits for the server.
    }
  },
}
