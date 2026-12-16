/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The app built into the studio, which every library is edited with: set by its deploy, and in development the stories feed's. */
  readonly VITE_APP_ADDRESS?: string
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
