import { loadAppAt } from './loadApp.js'

/** The app the studio is built with, at `address`, loaded as the studio first needs it; a problem thrown as its sentence. */
export function builtInApp(address) {
  if (!address) return undefined
  return async () => {
    const loaded = await loadAppAt(address)
    if (loaded.problem !== undefined) throw new Error(loaded.problem)
    return loaded.app
  }
}
