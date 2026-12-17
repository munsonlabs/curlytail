import { computed, defineComponent, Fragment, h, onBeforeUpdate, ref, watch } from 'vue'
import type { Component, ComponentPublicInstance } from 'vue'
import { matchVariant } from '../definitions/variantRules'
import { applyVariant, BASE_VARIANT } from '../definitions/variants'
import { firstElement } from '../render/drawn'
import { useRenderer } from '../render/renderer'
import { useWidth } from '../render/useWidth'
import WidgetNode from '../render/WidgetNode.vue'
import { tokenVars } from '../theme/tokens'
import type { Block, Definition, Kit } from '../types'
import { injectComponent, provideComponent } from './context'
import { blocksWithComponents, componentSpec, isComponent, MAX_COMPONENT_DEPTH, propSpecs, SLOT_SPEC, slotName } from './define'

// No wrapper: the component's root node is the use's element, given the use's attrs (its id, its click) as `host`.
function componentView(component: Definition): Component {
  return defineComponent({
    name: `CurlytailComponent_${component.id}`,
    props: Object.keys(propSpecs(component)),
    inheritAttrs: false,
    setup(props, { slots, attrs }) {
      const outer = injectComponent()
      const chain = [...(outer?.chain ?? []), component.id]
      const drawable = !outer?.chain.includes(component.id) && chain.length <= MAX_COMPONENT_DEPTH
      // A use given new children updates this, not the Slots deep inside drawing them, so each reads it to draw again.
      const given = ref(0)
      onBeforeUpdate(() => given.value++)
      provideComponent({ chain, outer, slot: (name) => (given.value, slots[name || 'default']?.()) })
      const locals = computed(() => ({ props: { ...props } }))
      const drawn = useComponentVariant(component, () => locals.value)
      return () => {
        if (!drawable) return null
        const vars = tokenVars(drawn.definition.value.vars)
        const look = Object.keys(vars).length ? { style: [vars, attrs.style] } : {}
        const variant = drawn.variants ? { 'data-component-variant': drawn.active.value } : {}
        const host = { ...attrs, ...look, ...variant }
        return h(WidgetNode, { ref: drawn.root, node: drawn.definition.value.root, locals: locals.value, host })
      }
    },
  })
}

// Picked for each use, by its props and the width of its own root, never the widget's.
function useComponentVariant(component: Definition, locals: () => Record<string, unknown>) {
  const { readValue, scheme } = useRenderer()
  const variants = !!component.variants?.length
  const root = ref<ComponentPublicInstance>()
  // Its root may draw nothing (its `if`), which has no width.
  const element = computed(() => (variants ? (firstElement(root.value?.$.subTree) as HTMLElement | undefined) : undefined))
  const measured = useWidth(element)
  // A frame later: the variant it picks may resize the root it measures, which, in the same frame, is a ResizeObserver loop.
  const width = ref<number>()
  watch(measured, (now) => requestAnimationFrame(() => (width.value = now)))
  const active = computed(
    () =>
      (variants && matchVariant(component, { width: width.value, scheme: scheme(), readValue: (path) => readValue(path, locals()) })) || BASE_VARIANT,
  )
  const definition = computed(() => applyVariant(component, active.value))
  return { variants, root, active, definition }
}

// Its children are the use's, drawn as the widget's own again: outside the component that holds the Slot.
const SlotView = defineComponent({
  name: 'CurlytailSlot',
  props: { name: { type: String, default: '' } },
  inheritAttrs: false,
  setup(props) {
    const current = injectComponent()
    provideComponent(current?.outer)
    return () => h(Fragment, current?.slot(slotName({ id: '', type: '', props })) ?? [])
  },
})

const slotBlock: Block = { ...SLOT_SPEC, component: SlotView }

// One block per component, so a component drawn again keeps its Vue component.
const madeBlocks = new WeakMap<Definition, Block>()

function componentBlock(component: Definition): Block {
  let block = madeBlocks.get(component)
  if (!block) madeBlocks.set(component, (block = { ...componentSpec(component), component: componentView(component) }))
  return block
}

interface Made {
  components: Definition[]
  kit: Kit
}

const madeKits = new WeakMap<Kit, Made>()

const sameList = (a: readonly Definition[], b: readonly Definition[]): boolean => a.length === b.length && a.every((one, at) => one === b[at])

// The kit itself when there are none, and the same kit again while they're the same components.
export function withComponents(kit: Kit, definitions: readonly Definition[] = []): Kit {
  const components = definitions.filter(isComponent)
  if (!components.length) return kit
  const made = madeKits.get(kit)
  if (made && sameList(made.components, components)) return made.kit
  const blocks = blocksWithComponents({ ...kit.blocks, [SLOT_SPEC.type]: slotBlock }, components, componentBlock)
  const next = { ...kit, blocks }
  madeKits.set(kit, { components, kit: next })
  return next
}
