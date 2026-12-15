/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Where the widgets are published: a studio's `/published/<app id>/`, set by the deploy. */
  readonly VITE_PUBLISHED?: string
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
