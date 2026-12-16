import type { LoadedApp } from '../types'
import { loadAppAt } from './loadApp'

export function builtInApp(address: string | undefined): (() => Promise<LoadedApp>) | undefined {
  if (!address) return undefined
  return async () => {
    const loaded = await loadAppAt(address)
    if (loaded.problem !== undefined) throw new Error(loaded.problem)
    return loaded.app
  }
}
