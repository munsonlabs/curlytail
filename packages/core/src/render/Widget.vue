<script setup lang="ts">
import { computed, getCurrentInstance, inject, onBeforeUpdate, onErrorCaptured, provide, ref, shallowRef, toRef, watch } from 'vue'
import { provideComponent } from '../components/context'
import { injectContext } from '../kit/provide'
import type { Slot } from 'vue'
import type { Definition, Kit, Placeholder, SchemePreference } from '../types'
import { useChosenWidget } from './chosenWidget'
import { stoppedDrawing } from './failures'
import { injectNesting, provideNesting } from './nesting'
import { createRenderer, NO_LOCALS, provideRenderer } from './renderer'
import { SKELETON } from './skeleton'
import { useWidgetLook, useWidgetScheme } from './widgetLook'
import { reportWidget } from './widgetReports'
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })
const props = withDefaults(
  defineProps<{
    kit?: Kit
    definition?: Definition
    definitions?: readonly Definition[]
    data?: unknown
    index?: number
    context?: unknown
    variant?: string
    theme?: string
    scheme?: SchemePreference
    eager?: boolean
    skeleton?: boolean
  }>(),
  {
    kit: undefined,
    definition: undefined,
    definitions: undefined,
    data: undefined,
    index: 0,
    context: undefined,
    variant: undefined,
    theme: undefined,
    scheme: 'auto',
    eager: false,
    skeleton: false,
  },
)
const emit = defineEmits<{ variant: [id: string] }>()
const slots = defineSlots<{ fallback?(props: { data: unknown }): unknown; placeholder?(props: Placeholder): unknown }>()

// A widget drawn inside another is part of the outer one: its view, its size and an editor's placeholders are that one's.
const parent = injectNesting()
const outermost = !parent
const element = ref<HTMLElement>()

// Drawn whole in its own shape with nothing of it seen, for an app that knows the widget before its data; and so is a
// widget drawn inside one.
const aroundSkeleton = inject(SKELETON, undefined)
const skeleton = computed(() => props.skeleton || !!aroundSkeleton?.value)
provide(SKELETON, skeleton)

const { givenKit, kit, drawn } = useChosenWidget(props, parent, element)
const scheme = useWidgetScheme(() => props.scheme)

const providedContext = injectContext()
const data = toRef(() => props.data)
const index = toRef(() => props.index)
const context = () => props.context ?? providedContext
// Only read while a definition is drawn: with none there's no element to view and no node to tap.
const widget = () => drawn.value?.id ?? ''

// An editor's, for its own nodes. Kept in a ref, as the slots an editor gives come and go (only while it's picking) and
// every node reads it.
const placeholder = shallowRef(outermost ? slots.placeholder : undefined)
onBeforeUpdate(() => (placeholder.value = outermost ? slots.placeholder : undefined))
const renderer = createRenderer({
  nested: !outermost,
  scheme: () => scheme.value,
  kit: () => kit.value,
  data,
  index,
  context,
  widget,
  fetches: () => drawn.value?.fetch,
  state: () => drawn.value?.state,
  placeholder: () => placeholder.value as Slot<Placeholder> | undefined,
  eager: () => props.eager || !!parent?.eager,
})
provideRenderer(renderer)

const { active, resolved, theme, vars } = useWidgetLook(props, { kit, drawn, scheme, element, readValue: renderer.readValue })
watch(active, (id) => emit('variant', id), { immediate: true })

// The root node's own drawing failing reaches here first; every other node's, the node above it.
onErrorCaptured((error, instance, info) => {
  const root = instance?.$.type === WidgetNode ? (instance.$.exposed as { fail(error: unknown): void }) : undefined
  if (!root || !stoppedDrawing(info)) return
  root.fail(error)
  return false
})

// Its own nodes are never a component's, even drawn by a Widget block inside one.
provideComponent(undefined)
provideNesting({
  component: getCurrentInstance()!.type,
  depth: parent ? parent.depth + 1 : 0,
  get ancestors() {
    return [...(parent?.ancestors ?? []), ...(drawn.value ? [drawn.value.id] : [])]
  },
  get kit() {
    return givenKit.value
  },
  get definitions() {
    return props.definitions
  },
  get data() {
    return props.data
  },
  get context() {
    return context()
  },
  get theme() {
    return props.theme
  },
  get scheme() {
    return scheme.value
  },
  get eager() {
    return renderer.eager()
  },
})

if (outermost)
  reportWidget({
    element: computed(() => (skeleton.value ? undefined : element.value)),
    kit: () => kit.value,
    view: () => ({ type: 'view', widget: widget(), data: data.value, index: index.value, context: context() }),
  })
</script>

<template>
  <div
    v-if="resolved"
    ref="element"
    class="w-root"
    :data-widget="resolved.id"
    :data-variant="active"
    :data-theme="theme.id"
    :data-scheme="scheme"
    :data-skeleton="skeleton || undefined"
    :aria-busy="skeleton || undefined"
    :style="vars"
  >
    <WidgetNode :node="resolved.root" :locals="NO_LOCALS" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>
