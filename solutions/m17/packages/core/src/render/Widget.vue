<script setup>
import { computed, ref, toRef, watch } from 'vue'
import WidgetNode from './WidgetNode.vue'
import { createRenderer, provideRenderer } from './renderer.js'
import { useWidth } from './useWidth.js'
import { injectContext, injectKit } from '../kit/provide.js'
import { matchDefinition } from '../definitions/match.js'
import { readDefinition } from '../definitions/read.js'
import { applyVariant, BASE_VARIANT, findVariant, matchVariant } from '../definitions/variants.js'
import { resolveScheme, themeForScheme, themeVars, usePreferredScheme } from '../theme/scheme.js'
import { tokenVars } from '../theme/tokens.js'

defineOptions({ name: 'CurlytailWidget' })

/**
 * A widget: its definition's tree drawn from the root, with the kit's blocks, its bindings reading the kit's sources
 * set up with `data`. Given `definitions` instead of one, it draws the first whose `match` holds for the data, and its
 * `fallback` slot when none does. `kit` and `context` fall back to what `provideKit()` gave.
 */
const props = defineProps({
  kit: { type: Object, default: undefined },
  definition: { type: Object, default: undefined },
  definitions: { type: Array, default: undefined },
  data: { type: null, required: true },
  index: { type: Number, default: 0 },
  context: { type: null, required: false },
  /** Pins a variant by id, or `'base'`. Omit it, or name one the widget hasn't got, to pick by the variants' rules. */
  variant: { type: String, default: undefined },
  /** One of the kit's themes by id. Defaults to the kit's first. */
  theme: { type: String, default: undefined },
  /** `auto` follows the device; `light` or `dark` forces one, switching the theme to its partner. */
  scheme: { type: String, default: 'auto' },
})

/** `variant`: the variant being drawn, `'base'` when none applies. */
const emit = defineEmits(['variant'])

const injectedKit = injectKit()
const injectedContext = injectContext()
const kit = computed(() => {
  const found = props.kit ?? injectedKit
  if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass `kit` or call provideKit()')
  return found
})

// As this Curlytail and kit read it: a widget published before a format step or a rename is brought up as it's drawn,
// and what's published is never rewritten.
const definition = computed(() => {
  const found = props.definition ?? (props.definitions ? matchDefinition(props.data, props.definitions) : undefined)
  return found && readDefinition(kit.value, found).definition
})

const renderer = createRenderer({
  kit: () => kit.value,
  data: toRef(() => props.data),
  index: toRef(() => props.index),
  context: () => props.context ?? injectedContext,
  widget: () => definition.value?.id,
  state: () => definition.value?.state,
})
provideRenderer(renderer)

const root = ref()
const width = useWidth(root)

const active = computed(() => {
  const def = definition.value
  if (!def || props.variant === BASE_VARIANT) return BASE_VARIANT
  if (findVariant(def, props.variant)) return props.variant
  return matchVariant(def, { width: width.value, readValue: (path) => renderer.readValue(path) }) ?? BASE_VARIANT
})
watch(active, (id) => emit('variant', id), { immediate: true })

// The root reads no locals: only a Repeat's children have them.
const NO_LOCALS = Object.freeze({})

const resolved = computed(() => definition.value && applyVariant(definition.value, active.value))

const device = usePreferredScheme()
const scheme = computed(() => resolveScheme(props.scheme, device.value))
const theme = computed(() => themeForScheme(kit.value, props.theme, scheme.value))
// The kit's look in its scheme (its tokens' defaults, then its theme's values), then the widget's vars, which
// `applyVariant` has put the variant's over.
const style = computed(() => ({ ...themeVars(kit.value, props.theme, scheme.value), ...tokenVars(resolved.value?.vars) }))
</script>

<template>
  <div
    v-if="resolved"
    ref="root"
    class="w-root"
    :data-widget="resolved.id"
    :data-variant="active"
    :data-theme="theme.id"
    :data-scheme="scheme"
    :style="style"
  >
    <WidgetNode :node="resolved.root" :locals="NO_LOCALS" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>
