import type { Alias } from 'vite'

// How the app resolves what it imports, carried to each build of its install so they read the same files: its
// aliases, and its conditions in a page and in Node.
export interface Resolving {
  alias: Alias[]
  conditions: string[]
  serverConditions: string[]
}
