import { shallowReactive } from 'vue'
import type { LoadedApp, Read } from '../types/index'
import { loadAppAt } from './loadApp'

// One page loads an address's app once, whichever libraries name it and whether it's built in.
const loads = new Map<string, Promise<Read<{ app: LoadedApp }>>>()

// What's in so far, for what draws: an address's app, or why it didn't load.
export const loaded = shallowReactive(new Map<string, Read<{ app: LoadedApp }>>())

export function appAt(address: string, { retry = false } = {}): Promise<Read<{ app: LoadedApp }>> {
  if (retry && loaded.get(address)?.problem !== undefined) {
    loads.delete(address)
    loaded.delete(address)
  }
  if (!loads.has(address))
    loads.set(
      address,
      loadAppAt(address).then((read) => (loaded.set(address, read), read)),
    )
  return loads.get(address)!
}
