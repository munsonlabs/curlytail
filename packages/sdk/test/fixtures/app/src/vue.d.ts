declare module '*.vue' {
  import type { BlockSpec } from '@curlytail/core'
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
  export const spec: BlockSpec
}
