<script setup lang="ts">
import { computed, getCurrentInstance, inject, onErrorCaptured, provide, ref, shallowRef, watch } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import { injectComponent } from '../components/context'
import { SLOT_TYPE } from '../components/componentSpec'
import { hasTest, ifHolds } from '../definitions/match'
import { repeatPosition } from '../definitions/repeatPosition'
import { childrenBySlot } from '../definitions/slots'
import { stateStyles } from '../definitions/states'
import { nodeStyle } from '../definitions/styles'
import type { Locals, Placeholder, TreeNode } from '../types'
import { drewSomething } from './drawn'
import { stoppedDrawing } from './failures'
import { createHandle } from './handle'
import { useRenderer } from './renderer'
import { answersRead, SKELETON, waitingValue } from './skeleton'

defineOptions({ name: 'CurlytailWidgetNode' })
// `host`: the attrs of the use a component's root is drawn for.
const props = defineProps<{ node: TreeNode; locals: Locals; host?: Record<string, unknown> }>()
const { nested: inNestedWidget, kit, readValue, run, scope, clickHandler, eventHandlers, placeholder, report } = useRenderer()
const read = (path: string): unknown => readValue(path, props.locals)

const block = computed(() => kit().blocks[props.node.type])

// While an answer it reads is out, drawn in its own shape with nothing of it seen, and so is everything inside it.
const around = inject(SKELETON, undefined)
const skeleton = computed(() => !!around?.value || answersRead(props.node).some((name) => read(`fetch.${name}.loading`) === true))
provide(SKELETON, skeleton)

const shown = computed(() => skeleton.value || !hasTest(props.node.if) || ifHolds(props.node.if, read))

// `null`, not `undefined`, when neither has a value: Vue would fill `undefined` with the block's own default.
const boundValue = (name: string, path: string): unknown => read(path) ?? props.node.props?.[name] ?? null

// A kit's own block may not give its component the defaults its spec says, so they're given here.
const specDefaults = computed(() => Object.fromEntries(Object.entries(block.value?.props ?? {}).map(([name, prop]) => [name, prop.default])))

const handle = computed(() => {
  if (!block.value?.handle) return undefined
  const { node, locals } = props
  return createHandle({ scope, read: (path) => readValue(path, locals), run: (action, carried) => run(node, action, locals, carried) })
})

const drawnProps = computed(() => {
  const drawn: Record<string, unknown> = { ...specDefaults.value, ...props.node.props }
  for (const [name, path] of Object.entries(props.node.bind ?? {}))
    drawn[name] = skeleton.value ? waitingValue(block.value?.props[name], props.node.props?.[name]) : boundValue(name, path)
  if (handle.value) drawn.curlytail = handle.value
  return drawn
})

// A component's own nodes, and a widget's drawn by a Widget block, are marked nested, so an editor selects their use; a
// Slot's children are the widget's again.
const nested = inNestedWidget || !!injectComponent()
const ids = computed(() => {
  if (props.host)
    return {
      'data-node-id': props.host['data-node-id'],
      'data-nested-node-id': props.host['data-nested-node-id'] ?? props.node.id,
      'data-component-variant': props.host['data-component-variant'],
    }
  return nested ? { 'data-nested-node-id': props.node.id } : { 'data-node-id': props.node.id }
})

// A component's root is its use's element, so the use's look goes over the root's own.
const states = computed(() => stateStyles(props.node))
// Nothing at all when there's nothing, so a plain node's element has no empty class or style.
const orNothing = <T>(list: T[]): T[] | undefined => (list.length ? list : undefined)
// Only what draws something stands in as a skeleton: a container's are its children's. Once its answer is in, it eases
// in rather than popping.
const waits = computed(() => skeleton.value && !block.value?.container)
const answered = ref(false)
watch(waits, (now, before) => before && !now && (answered.value = true))
const look = computed(() => [waits.value && 'w-skeleton', answered.value && 'w-answered'])
const classes = computed(() => orNothing([...states.value.classes, props.host?.class, ...look.value].filter(Boolean)))
const own = computed(() => ({ ...nodeStyle(props.node, (test) => ifHolds(test, read), read), ...states.value.vars }))
const style = computed(() => orNothing([Object.keys(own.value).length ? own.value : undefined, props.host?.style].filter(Boolean)))

// A component's root runs its own click, failing that its use's.
const onClick = computed(() => (skeleton.value ? undefined : (clickHandler(props.node, props.locals) ?? props.host?.onClick)))
// A tapped block that isn't a control of its own (a card, a picture) is made one, so the keyboard reaches it too.
const keyboardTap = computed(() => {
  const tap = onClick.value
  if (typeof tap !== 'function' || block.value?.control) return {}
  const onKeydown = (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return
    event.preventDefault()
    tap(event)
  }
  return { tabindex: 0, role: 'button', onKeydown }
})
const onEvents = computed(() => (block.value && !skeleton.value ? eventHandlers(props.node, props.locals, block.value) : {}))

// An inner Repeat's item goes over an outer one's: `item` is always what the nearest list is of.
const itemLocals = (item: unknown, index: number, count: number): Locals => ({ ...props.locals, item, repeat: repeatPosition(index, count) })

// A repeating block's children are its items', so they go in no slot of their own.
const slotted = computed(() => (block.value?.container && !block.value.repeats ? childrenBySlot(props.node.children ?? []) : {}))

// A block that throws as it's set up or drawn stops only itself; changed, it's tried again.
const failed = shallowRef<{ node: TreeNode; error: unknown }>()
const failure = computed(() => (failed.value?.node === props.node ? failed.value : undefined))
function fail(error: unknown): void {
  failed.value = { node: props.node, error }
  report(error, { node: props.node, drawing: true })
}
defineExpose({ fail })

// An error in a node's own drawing reaches the node above it first, so that one says which failed.
const WidgetNodeType = getCurrentInstance()!.type
onErrorCaptured((error, instance, info) => {
  if (!stoppedDrawing(info)) {
    report(error, { node: props.node, drawing: false })
    return false
  }
  const thrower = instance?.$
  const failing = thrower?.type === WidgetNodeType ? (thrower.exposed as { fail: typeof fail }) : { fail }
  failing.fail(error)
  return false
})

// In an editor, a block that drew nothing stands in a placeholder beside it saying why, so it can be seen and picked; it
// stays drawn, so the moment it has something the placeholder goes. A container's, a Slot's and a component's root's
// nothing is its children's or its use's.
const drawn = ref<ComponentPublicInstance>()
const drewNothing = ref(false)
const checkDrawn = (): void => void (drewNothing.value = !drewSomething(drawn.value?.$.subTree))
const standsIn = computed(() => !!placeholder() && shown.value && !block.value?.container && props.node.type !== SLOT_TYPE && !props.host)
const emptyPath = (): string | undefined => {
  const isEmpty = (value: unknown) => value == null || value === '' || (Array.isArray(value) && !value.length)
  return Object.entries(props.node.bind ?? {}).find(([name]) => isEmpty(drawnProps.value[name]))?.[1]
}
const standIn = computed((): Placeholder | undefined => {
  if (!standsIn.value || !block.value) return undefined
  if (failure.value) return { node: props.node, block: block.value, error: failure.value.error }
  if (!drewNothing.value) return undefined
  const empty = emptyPath()
  return { node: props.node, block: block.value, ...(empty && { empty }) }
})
watch(standsIn, (on) => on && checkDrawn())
const PlaceholderView = (given: { of: Placeholder }) => placeholder()?.(given.of)
</script>

<template>
  <component
    :is="block.component"
    v-if="block && shown && !failure"
    ref="drawn"
    v-bind="{ ...drawnProps, ...ids, ...keyboardTap, ...(waits && { 'aria-hidden': 'true' }) }"
    :class="classes"
    :style="style"
    :onClick="onClick"
    v-on="onEvents"
    @vue:mounted="standsIn && checkDrawn()"
    @vue:updated="standsIn && checkDrawn()"
  >
    <template v-if="block.repeats" #default="{ item, index, count }">
      <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" :locals="itemLocals(item, index, count)" />
    </template>
    <template v-for="(children, name) in slotted" :key="name" #[name]>
      <WidgetNode v-for="child in children" :key="child.id" :node="child" :locals="locals" />
    </template>
  </component>
  <div v-if="standIn" data-placeholder v-bind="ids"><PlaceholderView :of="standIn" /></div>
</template>
