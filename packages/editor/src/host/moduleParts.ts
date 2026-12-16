import type { Component } from 'vue'
import { lazy } from '../plugins/lazy'
import type { StudioModule } from '../types/host'
import { madeOnce } from './madeOnce'

export function moduleParts(modules: readonly StudioModule[]) {
  const once = madeOnce()
  return (place: string): Component[] => once(place, () => modules.flatMap((module) => (module.parts?.[place] ? [lazy(module.parts[place])] : [])))
}
