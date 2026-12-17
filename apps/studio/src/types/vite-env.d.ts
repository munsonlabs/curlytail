/// <reference types="vite/client" />

interface ImportMetaEnv {
  // The app built into the studio, for a library that names none: set by its deploy, and in development only when it's given.
  readonly VITE_APP_ADDRESS?: string
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
