import type { SetupSource } from '../types'
import { screenSource } from './screenSource'

// No prototype, so `builtinSources[id]` finds only what's here.
export const builtinSources: Record<string, SetupSource> = Object.assign(Object.create(null), { screen: screenSource })

/** Whether `id` is a source every kit has (`screen`), for rules, rather than one an app gives. */
export const isBuiltinSource = (id: string) => Object.hasOwn(builtinSources, id)
