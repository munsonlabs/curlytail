import { shallowReactive } from 'vue'
import type { LoadedApp, OrProblem } from '../types/index'
import { loadAppAt } from './loadApp'

// One page loads an address's app once, whichever libraries name it and whether it's built in.
const loads = new Map<string, Promise<OrProblem<{ app: LoadedApp }>>>()

// What's in so far, for what draws: an address's app, or why it didn't load.
export const loaded = shallowReactive(new Map<string, OrProblem<{ app: LoadedApp }>>())

async function loadAndKeep(address: string) {
  const read = await loadAppAt(address)
  loaded.set(address, read)
  return read
}

export function appAt(address: string, { retry = false } = {}): Promise<OrProblem<{ app: LoadedApp }>> {
  if (retry && loaded.get(address)?.problem !== undefined) {
    loads.delete(address)
    loaded.delete(address)
  }
  if (!loads.has(address)) loads.set(address, loadAndKeep(address))
  return loads.get(address)!
}
