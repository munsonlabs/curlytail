import { type InjectionKey, inject } from 'vue'
import type { NewsroomSignIn } from './signIn'

// What every page reads: the studio's API, and who's signed in.
export interface Newsroom {
  api: string
  signIn: NewsroomSignIn
}

export const NEWSROOM: InjectionKey<Newsroom> = Symbol('newsroom')

export function useNewsroom(): Newsroom {
  const newsroom = inject(NEWSROOM)
  if (!newsroom) throw new Error('[newsroom] A page is drawn outside the newsroom: mount it with main.ts.')
  return newsroom
}
