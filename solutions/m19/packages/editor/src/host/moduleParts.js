import { defineAsyncComponent, markRaw } from 'vue'
import { madeOnce } from './madeOnce.js'

/** The host's `partsAt(place)`: every module's part at a place, each loaded only as it's drawn, made once per place. */
export function moduleParts(modules) {
  const once = madeOnce()
  const lazy = (load) => markRaw(defineAsyncComponent(load))
  return (place) => once(place, () => modules.flatMap((module) => (module.parts?.[place] ? [lazy(module.parts[place])] : [])))
}
