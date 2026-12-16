import { type Component, defineAsyncComponent, markRaw } from 'vue'
import type { Loader } from '../types/host'

export const lazy = (load: Loader): Component => markRaw(defineAsyncComponent(load))
