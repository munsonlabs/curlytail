import type { LoadedApp } from '../types/index'
import { appAt } from './appAt'

// The app a studio's built with, for `createStudioApp`'s `app`: its problem thrown as the sentence the studio shows.
export function builtInApp(address: string | undefined): (() => Promise<LoadedApp>) | undefined {
  if (!address) return undefined
  return async () => {
    const loaded = await appAt(address)
    if (loaded.problem !== undefined) throw new Error(loaded.problem)
    return loaded.app
  }
}
