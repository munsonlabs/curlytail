import { type InjectionKey, type ShallowRef, inject, shallowRef } from 'vue'

// Whether the studio's kept to the element it's mounted in, and the element its pages scroll in there.
export interface Embedding {
  embedded: boolean
  scroller: ShallowRef<HTMLElement | null>
}

export const EMBEDDING: InjectionKey<Embedding> = Symbol('curlytail-embedding')

export const useEmbedding = () => inject(EMBEDDING, () => ({ embedded: false, scroller: shallowRef(null) }), true)
