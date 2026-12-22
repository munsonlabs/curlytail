<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { isComponent } from '../components/componentSpec'
import { injectContext, injectKit } from '../kit/provide'
import { keyedItems } from '../render/keyedItems'
import Widget from '../render/Widget.vue'
import { useWidth } from '../render/useWidth'
import { resolveScheme, themeForScheme, usePreferredScheme } from '../theme/scheme'
import { themeVars } from '../theme/themeVars'
import type { Definition, Kit, LayoutDefinition, LayoutSlot, LibraryLoader, PlacingWidget, SchemePreference } from '../types'
import { useContextReader } from './contextReader'
import { useItemReader } from './itemReader'
import { hasFullWidths, placeItems, variantIn } from './place'
import { resolveLayout } from './resolve'
import { atBreakpoint, screenFor } from './screens'
import { bandsOf, stackedOf } from './sections'

defineOptions({ name: 'CurlytailLayout' })
const props = withDefaults(
  defineProps<{
    kit?: Kit
    layout: LayoutDefinition
    items: readonly unknown[]
    definitions?: readonly Definition[]
    placing?: readonly PlacingWidget[]
    library?: LibraryLoader
    context?: unknown
    theme?: string
    scheme?: SchemePreference
    variant?: string
    showEmpty?: boolean
  }>(),
  {
    kit: undefined,
    definitions: undefined,
    placing: undefined,
    library: undefined,
    context: undefined,
    theme: undefined,
    scheme: 'auto',
    variant: undefined,
    showEmpty: false,
  },
)
const emit = defineEmits<{ variant: [id: string] }>()
defineSlots<{
  item?(props: { item: unknown; place: LayoutSlot; definition: Definition | undefined; variant: string | undefined }): unknown
  empty?(props: { place: LayoutSlot }): unknown
}>()

const providedKit = injectKit()
const providedContext = injectContext()
const kit = computed(() => {
  const found = props.kit ?? props.library?.kit.value ?? providedKit
  if (!found) throw new Error('[curlytail] <Layout> needs a kit: pass `kit` or a `library`, or call provideKit() in a component above it.')
  return found
})
const context = computed(() => props.context ?? providedContext)

const definitions = computed(() => props.definitions ?? props.library?.definitions.value ?? [])
// A library places by every widget's match from its index, so an item goes where it belongs before its widget arrives.
const placing = computed((): readonly PlacingWidget[] => {
  if (props.placing) return props.placing
  const index = props.library?.index.value?.widgets
  if (!index) return definitions.value
  const widgets = index.filter((entry) => !isComponent(entry))
  return widgets.map((entry) => definitions.value.find((definition) => definition.id === entry.id) ?? { id: entry.id, match: entry.match })
})

const root = ref<HTMLElement>()
const width = useWidth(root)
// Its own width, not the window's: a layout in a sidebar is drawn as the phone it fits.
const breakpoint = computed(() => screenFor(width.value ?? Infinity).breakpoint)

const readContext = useContextReader(kit, context)
const resolved = computed(() => resolveLayout(props.layout, readContext, props.variant))
watch(
  () => resolved.value.variant,
  (id) => emit('variant', id),
  { immediate: true },
)

const readItem = useItemReader(kit, () => props.items, context)
const placed = computed(() => placeItems(resolved.value.layout, props.items, { showEmpty: props.showEmpty, definitions: placing.value, readItem }))
const bands = computed(() => bandsOf(stackedOf(placed.value, resolved.value.layout, breakpoint.value), resolved.value.layout.sections))

watch(
  placed,
  (cells) => {
    const library = props.library
    if (!library) return
    const loaded = new Set(definitions.value.map((definition) => definition.id))
    // A widget that can't be loaded is the loader's to report (`error`, `skipped`); the rest of the page still draws.
    for (const { slot, items } of cells) {
      if (slot.widget) {
        if (items.length && !loaded.has(slot.widget)) library.load(slot.widget).catch(() => undefined)
        continue
      }
      // The one the index picks, though another loaded matches it too.
      for (const item of items) if (!loaded.has(library.pick(item) ?? '')) library.loadFor(item).catch(() => undefined)
    }
  },
  { immediate: true },
)

const device = usePreferredScheme()
const scheme = computed(() => resolveScheme(props.scheme, device.value))
const look = computed(() => themeVars(kit.value, themeForScheme(kit.value, props.theme, scheme.value), scheme.value))

const columns = computed(() => props.layout.columns ?? 12)
const at = (values: LayoutSlot['span'], fallback: number) => atBreakpoint(values, breakpoint.value, fallback) ?? fallback
const cellStyle = (slot: LayoutSlot, full: boolean | undefined) =>
  full
    ? { gridColumn: '1 / -1' }
    : { gridColumn: `span ${Math.min(at(slot.span, columns.value), columns.value)}`, gridRow: `span ${at(slot.rows, 1)}` }
// A layout with full-width items never packs a cell into a gap above one: decided by the layout, so a page packs the same whatever its feed.
const flow = computed(() => (hasFullWidths(resolved.value.layout) ? 'row' : undefined))

// A slot pins a widget, never a component: those are drawn inside widgets. The first of an id is the one, as for a match.
const widgetsById = computed(() => {
  const byId = new Map<string, Definition>()
  for (const one of definitions.value) if (!isComponent(one) && !byId.has(one.id)) byId.set(one.id, one)
  return byId
})
const definitionFor = (slot: LayoutSlot) => (slot.widget ? widgetsById.value.get(slot.widget) : undefined)
const variantFor = (slot: LayoutSlot, item: unknown) => variantIn(slot, item, placing.value)
</script>

<template>
  <div
    ref="root"
    class="w-layout"
    :data-variant="resolved.variant"
    :data-breakpoint="breakpoint"
    :style="{ ...look, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoFlow: flow }"
  >
    <div
      v-for="band in bands"
      :key="`${band.section}:${band.pass ?? ''}:${band.cells[0]!.slot.id}:${band.cells[0]!.part ?? ''}`"
      :class="['w-layout-band', { 'is-styled': band.style }]"
      :data-band="band.style ? band.section : undefined"
      :style="band.style && { ...band.style, gridAutoFlow: flow }"
    >
      <div
        v-for="{ slot, items: held, section, pass, part, full } in band.cells"
        :key="`${slot.id}:${pass ?? ''}:${part ?? ''}`"
        class="w-layout-cell"
        :data-slot="slot.id"
        :data-section="section"
        :data-pass="pass"
        :data-full="full || undefined"
        :style="cellStyle(slot, full)"
      >
        <slot v-if="!held.length" name="empty" :place="slot" />
        <template v-for="{ item, key } in keyedItems(held)" :key="key">
          <slot name="item" :item="item" :place="slot" :definition="definitionFor(slot)" :variant="variantFor(slot, item)">
            <Widget
              v-if="slot.widget ? definitionFor(slot) : definitions.length"
              :kit="kit"
              :definition="definitionFor(slot)"
              :definitions="slot.widget ? undefined : definitions"
              :data="item"
              :context="context"
              :variant="variantFor(slot, item)"
              :theme="theme"
              :scheme="scheme"
            />
          </slot>
        </template>
      </div>
    </div>
  </div>
</template>

<style>
.w-layout {
  display: grid;
  grid-auto-flow: row dense;
  gap: var(--w-space-4);
  min-width: 0;
}
/* A section's cells sit on the layout's grid; a styled one's band spans it, its own columns the layout's. */
.w-layout-band {
  display: contents;
}
.w-layout-band.is-styled {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
  grid-auto-flow: row dense;
  row-gap: inherit;
  min-width: 0;
}
.w-layout-cell {
  display: flex;
  flex-direction: column;
  gap: var(--w-space-4);
  min-width: 0;
}
</style>
