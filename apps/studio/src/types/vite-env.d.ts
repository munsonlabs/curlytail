/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The app the studio opens while none is remembered: set by its deploy. */
  readonly VITE_APP_ADDRESS?: string
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
