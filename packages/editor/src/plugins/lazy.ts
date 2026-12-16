import { type Component, defineAsyncComponent, markRaw } from 'vue'

export const lazy = (load: () => Promise<Component | { default: Component }>): Component => markRaw(defineAsyncComponent(load))
