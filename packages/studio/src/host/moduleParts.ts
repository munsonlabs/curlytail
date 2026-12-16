import { type Component, markRaw, shallowReactive } from 'vue'
import { lazy } from '@curlytail/editor'
import { type StudioModule, madeOnce } from '@curlytail/editor/host'

type Loaded = Component | { default: Component }

export function moduleParts(modules: readonly StudioModule[]) {
  const once = madeOnce()
  const loadersAt = (place: string) => modules.flatMap((module) => (module.parts?.[place] ? [module.parts[place]] : []))
  const partsAt = (place: string): Component[] => once(place, () => shallowReactive(loadersAt(place).map((load) => lazy(load))))
  const ready = shallowReactive(new Set<string>())
  const fetching = new Map<string, Promise<void>>()

  // Each part loaded takes its lazy stand-in's place, so it's drawn at once: a stand-in draws nothing for a tick first.
  // One that fails to load is said in the console, and its place drawn without it.
  async function load(place: string) {
    const parts = partsAt(place)
    const loaded = await Promise.allSettled(loadersAt(place).map((load) => load() as Promise<Loaded>))
    loaded.forEach((each, index) => {
      if (each.status === 'fulfilled') parts[index] = markRaw('default' in each.value ? each.value.default : each.value)
      else console.error(`A module’s part at “${place}” didn’t load, so it’s left out:`, each.reason)
    })
    ready.add(place)
  }

  return {
    partsAt,
    fetchParts(place: string): Promise<void> {
      if (!fetching.has(place)) fetching.set(place, load(place))
      return fetching.get(place)!
    },
    partsReady: (place: string): boolean => ready.has(place),
  }
}
