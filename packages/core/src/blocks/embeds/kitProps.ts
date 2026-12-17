import { defineComponent, h } from 'vue'
import type { Component } from 'vue'
import type { Block, BlockSpec } from '../../types'

// Its component given props the kit sets, over anything a widget's JSON names the same: a widget can't reach them.
export function withKitProps(spec: BlockSpec, component: Component, kitProps: Record<string, unknown>): Block {
  const wrapper = defineComponent({
    name: `Curlytail${spec.type}Block`,
    inheritAttrs: false,
    setup:
      (_, { attrs }) =>
      () =>
        h(component, { ...attrs, ...kitProps }),
  })
  return { ...spec, component: wrapper }
}
