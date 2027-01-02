/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The install's folder, from the page's, which the example app's curlytail() plugin builds it into. */
  readonly CURLYTAIL_INSTALL?: string
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
