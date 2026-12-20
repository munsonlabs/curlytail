/// <reference types="vite/client" />

declare module '*.ce.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
  export const spec: { type: string; props: Record<string, { default: unknown }> } & Record<string, unknown>
}
