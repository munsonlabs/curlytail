import { type Component, markRaw, shallowReactive } from 'vue'
import { lazy } from '../plugins/lazy'
import type { StudioModule } from '../types/host'
import { madeOnce } from './madeOnce'

type Loaded = Component | { default: Component }

export function moduleParts(modules: readonly StudioModule[]) {
  const once = madeOnce()
  const loadersAt = (place: string) => modules.flatMap((module) => (module.parts?.[place] ? [module.parts[place]] : []))
  const partsAt = (place: string): Component[] => once(place, () => shallowReactive(loadersAt(place).map((load) => lazy(load))))
  const ready = shallowReactive(new Set<string>())
  const fetching = new Set<string>()

  // Each part loaded takes its lazy stand-in's place, so it's drawn at once: a stand-in draws nothing for a tick first.
  async function fetchParts(place: string) {
    const parts = partsAt(place)
    const loaded = await Promise.allSettled(loadersAt(place).map((load) => load() as Promise<Loaded>))
    loaded.forEach((each, index) => {
      if (each.status === 'fulfilled') parts[index] = markRaw('default' in each.value ? each.value.default : each.value)
    })
    ready.add(place)
  }

  return {
    partsAt,
    partsReady(place: string): boolean {
      if (!fetching.has(place)) {
        fetching.add(place)
        void fetchParts(place)
      }
      return ready.has(place)
    },
  }
}
