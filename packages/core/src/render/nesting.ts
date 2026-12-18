import { inject, provide } from 'vue'
import type { Component, InjectionKey } from 'vue'
import type { Definition, Kit, Scheme } from '../types'

export const MAX_DEPTH = 4

// What a <Widget> hands the Widget blocks inside it. Its component is handed down, as importing it would be a cycle.
export interface Nesting {
  component: Component
  depth: number
  ancestors: readonly string[]
  kit: Kit
  definitions: readonly Definition[] | undefined
  data: unknown
  context: unknown
  theme: string | undefined
  scheme: Scheme
  eager: boolean
}

const NESTING: InjectionKey<Nesting> = Symbol('curlytail-nesting')

export const provideNesting = (nesting: Nesting): void => provide(NESTING, nesting)

export const injectNesting = (): Nesting | undefined => inject(NESTING, undefined)

// A widget inside itself, however deep, would never end; nor would a long enough chain of others.
export const drawsHere = (id: string, parent: Nesting | undefined): boolean => !parent || (parent.depth < MAX_DEPTH && !parent.ancestors.includes(id))
