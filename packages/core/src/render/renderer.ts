import { inject, provide } from 'vue'
import type { InjectionKey } from 'vue'
import { parsePath, readPath } from '../definitions/paths'
import type { Values } from '../types'

export interface Renderer {
  readValue: (path: string) => unknown
}

const RENDERER: InjectionKey<Renderer> = Symbol('curlytail-renderer')

// `values` is a function so each read goes through the prop as it is now, and a change draws again.
export function createRenderer(values: () => Values): Renderer {
  function readValue(path: string): unknown {
    const { negate, source, keys } = parsePath(path)
    const value = readPath(values(), [source, ...keys])
    return negate ? !value : value
  }
  return { readValue }
}

export const provideRenderer = (renderer: Renderer): void => provide(RENDERER, renderer)

export function useRenderer(): Renderer {
  const renderer = inject(RENDERER)
  if (!renderer) throw new Error('[curlytail] A WidgetNode is drawn only inside a <Widget>, which gives it the values it reads.')
  return renderer
}
