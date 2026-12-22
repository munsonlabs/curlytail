import { type Component, type InjectionKey, type ShallowRef, inject, shallowRef } from 'vue'
import type { AppScheme } from '@curlytail/pegboard'

// How the app holds the studio; `scroller` is the element its pages scroll in once it's `embedded`.
export interface Embedding {
  embedded: boolean
  scroller: ShallowRef<HTMLElement | null>
  scheme: () => AppScheme | undefined
  library?: string
  shows: (page: string) => boolean
  // Embedded, the marks over home's and a library's titles are only the app's own: the studio's would be a second brand.
  heroMarks?: { mark?: Component; paw?: Component }
}

export const EMBEDDING: InjectionKey<Embedding> = Symbol('curlytail-embedding')

const fullPage = (): Embedding => ({ embedded: false, scroller: shallowRef(null), scheme: () => undefined, shows: () => true })

export const useEmbedding = () => inject(EMBEDDING, fullPage, true)
