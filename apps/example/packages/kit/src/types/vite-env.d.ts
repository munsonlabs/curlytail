/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  import type { BlockSpec } from '@curlytail/core'
  const component: DefineComponent
  export default component
  export const spec: BlockSpec
}
