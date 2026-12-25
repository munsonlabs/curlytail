<script setup lang="ts">
import { computed, getCurrentInstance, inject, onBeforeUpdate, onErrorCaptured, provide, ref, shallowRef, toRef, watch, watchEffect } from 'vue'
import { withComponents } from '../components/withComponents'
import { provideComponent } from '../components/context'
import { matchDefinition } from '../definitions/match'
import { readDefinition } from '../definitions/read'
import { matchVariant } from '../definitions/variantRules'
import { applyVariant, BASE_VARIANT, findVariant, variantIds } from '../definitions/variants'
import { injectContext, injectKit } from '../kit/provide'
import { resolveScheme, themeForScheme, usePreferredScheme } from '../theme/scheme'
import { themeVars } from '../theme/themeVars'
import { widgetVars } from '../theme/tokens'
import type { Slot } from 'vue'
import type { Definition, Kit, Placeholder, SchemePreference } from '../types'
import { stoppedDrawing } from './failures'
import { heldWhileSeen } from './heldWhileSeen'
import { drawsHere, injectNesting, MAX_DEPTH, provideNesting } from './nesting'
import { createRenderer, NO_LOCALS, provideRenderer } from './renderer'
import { reportHeight } from './reportHeight'
import { SKELETON } from './skeleton'
import { trackViews } from './trackViews'
import { useWidth } from './useWidth'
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

// Drawn whole in its own shape with nothing of it seen, for an app that knows the widget before its data; and so is a
// widget drawn inside one.
const aroundSkeleton = inject(SKELETON, undefined)
const skeleton = computed(() => props.skeleton || !!aroundSkeleton?.value)
provide(SKELETON, skeleton)

const providedKit = injectKit()
const providedContext = injectContext()
const parent = injectNesting()
const givenKit = computed(() => {
  const found = props.kit ?? providedKit
  if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass `kit`, or call provideKit() in a component above it.')
  return found
})
const kit = computed(() => withComponents(givenKit.value, props.definitions))

function foundDefinition(): Definition | undefined {
  if (props.definition) return props.definition
  if (!props.definitions) throw new Error('[curlytail] <Widget> needs a `definition` to draw, or `definitions` to pick one from by its data.')
  // A library's index picks, so a broader widget loaded first never draws what a narrower one before it in the index
  // matches: nothing's drawn until the one picked is loaded.
  const library = givenKit.value.library
  if (library) {
    const picked = library.pick(props.data, { except: parent?.ancestors ?? [] })
    return props.definitions.find((one) => one.id === picked)
  }
  // Inside another, the first that matches of those not drawn above it: one that is would draw nothing.
  return matchDefinition(props.data, parent ? props.definitions.filter((each) => drawsHere(each.id, parent)) : props.definitions)
}

// Drawn as this Curlytail and its kit read it: what's published is never rewritten, only brought up as it's read.
const definition = computed(() => {
  const found = foundDefinition()
  return found && drawsHere(found.id, parent) ? readDefinition(kit.value, found).definition : undefined
})

const element = ref<HTMLElement>()
// A library's refresh changes what's drawn only off screen, unless its loader draws each change at once (a preview's).
const drawn = heldWhileSeen(
  () => definition.value,
  element,
  () => !!givenKit.value.library?.holdsWhileSeen,
)

// A library loader's kit loads the widget its data matches the first time it's drawn, never one drawn around it.
watchEffect(() => {
  const library = givenKit.value.library
  if (!library || props.definition || !props.definitions || definition.value || (parent && parent.depth >= MAX_DEPTH)) return
  library.loadFor(props.data, { except: parent?.ancestors ?? [] }).catch(() => undefined)
})

const data = toRef(() => props.data)
const index = toRef(() => props.index)
const context = () => props.context ?? providedContext
// Only read while a definition is drawn: with none there's no element to view and no node to tap.
const widget = () => drawn.value?.id ?? ''

const device = usePreferredScheme()
const scheme = computed(() => resolveScheme(props.scheme, device.value))

// A widget drawn inside another is part of the outer one's view, so only the outermost is tracked.
const outermost = !parent

// An editor's, for its own nodes: a nested widget's are its Widget block's. Kept in a ref, as the slots an editor gives
// come and go (only while it's picking) and every node reads it.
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

// The root node's own drawing failing reaches here first; every other node's, the node above it.
onErrorCaptured((error, instance, info) => {
  const root = instance?.$.type === WidgetNode ? (instance.$.exposed as { fail(error: unknown): void }) : undefined
  if (!root || !stoppedDrawing(info)) return
  root.fail(error)
  return false
})

const width = useWidth(element)

// Pinned, one id or one of each group's; those the widget hasn't got left out, so an app can pin one name across widgets
// that may lack it, and none left falling back to the rules.
const active = computed(() => {
  const shown = drawn.value
  if (!shown || props.variant === BASE_VARIANT) return BASE_VARIANT
  const pinned = variantIds(props.variant).filter((id) => findVariant(shown, id))
  if (pinned.length) return pinned.join(' ')
  return matchVariant(shown, { width: width.value, scheme: scheme.value, readValue: renderer.readValue }) ?? BASE_VARIANT
})
watch(active, (id) => emit('variant', id), { immediate: true })

const resolved = computed(() => drawn.value && applyVariant(drawn.value, active.value))

const theme = computed(() => themeForScheme(kit.value, props.theme, scheme.value))
// Last wins: the kit's own tokens' defaults and its theme, then the widget's vars, which applyVariant put the variant's over.
const look = computed(() => ({ ...themeVars(kit.value, theme.value, scheme.value), ...widgetVars(resolved.value?.vars) }))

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

// Only the outermost's height is a whole item's, and a skeleton's is a guess.
if (outermost) reportHeight(element, () => (skeleton.value ? undefined : givenKit.value.library?.drew), widget)

if (outermost)
  trackViews({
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
    :style="look"
  >
    <WidgetNode :node="resolved.root" :locals="NO_LOCALS" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>
