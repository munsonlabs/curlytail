export { default as Widget } from './render/Widget.vue'
export { builtinBlocks } from './blocks/builtin'
export { createKit, extendKit } from './kit/createKit'
export { defineSource } from './kit/defineSource'
export { provideKit } from './kit/provide'
export type {
  Block,
  BlockSpec,
  ComposableSource,
  Definition,
  FieldSpec,
  Kit,
  KitAdditions,
  KitOptions,
  PropSpec,
  SetupSource,
  SourceSetup,
  SourceSpec,
  TreeNode,
} from './types'
