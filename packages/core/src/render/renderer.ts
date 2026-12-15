import { effectScope, inject, provide } from 'vue'
import type { InjectionKey, Ref } from 'vue'
import { parsePath, readPath } from '../definitions/paths'
import { sourcesIn } from '../kit/sources'
import type { Kit } from '../types'

export interface Renderer {
  kit: () => Kit
  readValue: (path: string) => unknown
}

export interface RendererOptions {
  kit: () => Kit
  data: Readonly<Ref<unknown>>
  index: Readonly<Ref<number>>
  context: () => unknown
}

const RENDERER: InjectionKey<Renderer> = Symbol('curlytail-renderer')

// Made in a component's setup, its scope is the component's, so it stops when the widget unmounts.
export function createRenderer({ kit, data, index, context }: RendererOptions): Renderer {
  const source = sourcesIn(
    effectScope(),
    (id) => kit().sources[id],
    () => ({ data, index, context: context() }),
  )

  function readValue(path: string): unknown {
    const { negate, source: id, keys } = parsePath(path)
    const value = readPath(source(id), keys)
    return negate ? !value : value
  }

  return { kit, readValue }
}

export const provideRenderer = (renderer: Renderer): void => provide(RENDERER, renderer)

export function useRenderer(): Renderer {
  const renderer = inject(RENDERER)
  if (!renderer) throw new Error('[curlytail] A WidgetNode is drawn only inside a <Widget>, which gives it the values it reads.')
  return renderer
}
