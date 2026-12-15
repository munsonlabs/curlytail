export { default as Widget } from './render/Widget.vue'
export { builtinBlocks } from './blocks/builtin'
export { createKit, extendKit } from './kit/createKit'
export { provideKit } from './kit/provide'
export type {
  Block,
  BlockSpec,
  Definition,
  FieldSpec,
  Kit,
  KitAdditions,
  KitOptions,
  PropSpec,
  SourceSetup,
  SourceSpec,
  TreeNode,
  Values,
} from './types'
