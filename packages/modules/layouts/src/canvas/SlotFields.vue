<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Breakpoint, SlotFill } from '@curlytail/core'
import { SCREENS } from '@curlytail/core/layout'
import { atBreakpoint, drawnByFill, matchDefinition, sectionsOf, suitsVariant, useItemReader, variantRule } from '@curlytail/core/editing'
import { MatchFields, matchOf, rulesOf } from '@curlytail/editor'
import type { Rule } from '@curlytail/editor'
import {
  BaseBadge,
  BaseButton,
  BaseCaption,
  BaseInput,
  BaseSelect,
  BaseTooltip,
  EditorPanelHead,
  EditorSection,
  NumberField,
} from '@curlytail/pegboard'
import type { ChangeOptions } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { fillWidgetLabel, fillWidgetsOf, removeFillWidget, setFillOnly } from '../model/fillWidgets'
import { sectionOf } from '../model/order'
import { effectiveSlot, isOverridden, removeSlot, renameSlot, setAt, setSlotField } from '../model/slots'
import type { SizeField, SlotField } from '../types'

const props = withDefaults(defineProps<{ id: string; closable?: boolean }>(), { closable: true })
const emit = defineEmits<{ close: [] }>()
const editor = useLayoutEditor()

const variant = computed(() => editor.editing)
const slot = computed(() => effectiveSlot(editor.layout, variant.value, props.id))
const set = (field: SlotField, value: unknown) => editor.apply(setSlotField(editor.layout, variant.value, props.id, field, value))
const overridden = (...fields: SlotField[]) =>
  fields.some((field) => isOverridden(editor.layout, variant.value, props.id, field)) ? 'this variant' : undefined
function reset(...fields: SlotField[]) {
  editor.apply(fields.reduce((layout, field) => setSlotField(layout, variant.value, props.id, field, undefined), editor.layout))
}

const screen = computed(() => SCREENS.find((each) => each.breakpoint === editor.breakpoint)!)
const columns = computed(() => editor.layout.columns ?? 12)
const below = (field: SizeField) => {
  const at = SCREENS.findIndex((each) => each.breakpoint === editor.breakpoint)
  const lower = SCREENS[at - 1]?.breakpoint as Breakpoint | undefined
  return String((lower && atBreakpoint(slot.value?.[field], lower)) ?? (field === 'span' ? columns.value : 1))
}
function setSize(field: SizeField, value: string | number, options?: ChangeOptions) {
  const number = value === '' ? undefined : Number(value)
  editor.apply(setAt(editor.layout, variant.value, props.id, field, editor.breakpoint, number), options)
}

const repeats = computed(() => !!sectionsOf(editor.layout)[sectionOf(editor.layout, props.id)]?.repeat)
const mode = computed(() => (slot.value?.pin !== undefined ? 'pin' : 'take'))
const MODES = computed(() => [
  { label: 'Takes the next', value: 'take' },
  // Going round, a pinned item would be gone after the first pass.
  { label: 'Is one item', value: 'pin', disabled: repeats.value },
])
const samples = computed(() => editor.props.samples ?? [])
const idOf = (item: unknown) => String((item as { id?: unknown })?.id ?? '')
function setMode(next: unknown) {
  const where = slot.value?.fill?.where
  let layout = setSlotField(editor.layout, variant.value, props.id, 'pin', next === 'pin' ? idOf(samples.value[0]) : undefined)
  layout = setSlotField(layout, variant.value, props.id, 'fill', next === 'pin' ? undefined : { take: 1, ...(where && { where }) })
  editor.apply(layout)
}
const setTake = (value: string | number) => set('fill', { ...slot.value?.fill, take: Math.max(1, Math.round(Number(value)) || 1) })

// Kept here, so a rule still being written (no path yet) stays while the fill leaves it out.
const rules = ref<Rule[]>([])
watch(
  () => [props.id, variant.value],
  () => (rules.value = rulesOf(slot.value?.fill?.where)),
  { immediate: true },
)
function setRules(next: Rule[]) {
  rules.value = next
  const where = matchOf(next)
  const { where: _, ...fill }: SlotFill = slot.value?.fill ?? {}
  set('fill', where.length ? { ...fill, where } : Object.keys(fill).length ? fill : undefined)
}

const readItem = useItemReader(
  () => editor.props.kit,
  samples,
  () => editor.context,
)
const fillWidgets = computed(() =>
  fillWidgetsOf(slot.value).map((entry) => {
    const drawn = samples.value.filter((item) => matchDefinition(item, editor.definitions)?.id === entry.widget)
    const suited = entry.variant ? drawn.filter((item) => suitsVariant(item, entry, editor.definitions, readItem)) : drawn
    return {
      ...entry,
      label: fillWidgetLabel(entry, editor.definitions),
      filters: !!entry.variant && variantRule(entry, editor.definitions) != null,
      takes: entry.only ? suited.length : drawn.length,
      drawn: drawn.length,
      suited: suited.length,
    }
  }),
)
const onlyTip = (entry: (typeof fillWidgets.value)[number]) =>
  entry.only
    ? `Only the items it suits, ${entry.suited} of ${entry.drawn}: take every one its widget draws`
    : `Every item its widget draws, ${entry.drawn}, drawn this way: take only the ${entry.suited} it suits`
const drawnBy = computed(() => drawnByFill(slot.value?.fill, editor.definitions, readItem))
const takenSamples = computed(() => samples.value.filter(drawnBy.value))

// A select can't hold an empty value, so "none" has a name.
const ANY = '*'
const widgetItems = computed(() => [
  { label: 'Whichever matches', value: ANY },
  ...editor.definitions.map((definition) => ({ label: definition.name ?? definition.id, value: definition.id })),
])
const forced = computed(() => editor.definitions.find((definition) => definition.id === slot.value?.widget))
const variantItems = computed(() => [
  { label: 'By its rules', value: ANY },
  { label: 'Base', value: 'base' },
  ...(forced.value?.variants ?? []).map((each) => ({ label: each.id, value: each.id })),
])
const itemItems = computed(() =>
  samples.value.map((item, at) => ({ label: (item as { title?: string })?.title ?? (idOf(item) || `Sample ${at + 1}`), value: idOf(item) })),
)

const renaming = ref('')
function rename() {
  const to = renaming.value.trim()
  renaming.value = ''
  if (to && to !== props.id) {
    const next = renameSlot(editor.layout, props.id, to)
    editor.apply(next)
    if (next !== editor.layout) editor.selected = to
  }
}
function remove() {
  editor.apply(removeSlot(editor.layout, props.id))
  emit('close')
}
</script>

<template>
  <div v-if="slot" class="slot-fields">
    <EditorPanelHead icon="i-lucide-layout-panel-left">
      <BaseInput
        v-if="!variant"
        :model-value="renaming || id"
        size="xs"
        variant="ghost"
        class="slot-fields-name"
        aria-label="The slot's id"
        @update:model-value="renaming = String($event)"
        @change="rename"
        @keydown.enter="rename"
      />
      <code v-else class="slot-fields-name">#{{ id }}</code>
      <template #actions>
        <BaseTooltip :text="slot.hidden ? 'Show it' : 'Hide it'">
          <BaseButton
            :icon="slot.hidden ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            size="xs"
            :color="slot.hidden ? 'warning' : 'neutral'"
            variant="ghost"
            :aria-label="slot.hidden ? 'Show the slot' : 'Hide the slot'"
            :aria-pressed="!!slot.hidden"
            @click="set('hidden', slot.hidden ? undefined : true)"
          />
        </BaseTooltip>
        <BaseTooltip v-if="!variant" text="Delete the slot">
          <BaseButton icon="i-lucide-trash-2" size="xs" color="error" variant="ghost" aria-label="Delete the slot" @click="remove" />
        </BaseTooltip>
        <BaseButton v-if="closable" icon="i-lucide-x" size="xs" color="neutral" variant="ghost" aria-label="Close" @click="emit('close')" />
      </template>
    </EditorPanelHead>
    <BaseCaption
      v-if="variant"
      icon="i-lucide-git-branch"
      class="slot-fields-variant"
      :text="`Editing ${variant}: changes go to the variant, the base stays as it is.`"
    />

    <div class="slot-fields-body">
      <EditorSection :label="`Size on a ${screen.label.toLowerCase()}`" :changed="overridden('span', 'rows')">
        <template v-if="overridden('span', 'rows')" #actions>
          <BaseButton
            icon="i-lucide-rotate-ccw"
            size="xs"
            color="warning"
            variant="ghost"
            aria-label="Reset its size to the base's"
            @click="reset('span', 'rows')"
          />
        </template>
        <div class="slot-fields-pair">
          <NumberField
            label="Columns"
            :model-value="slot.span?.[editor.breakpoint] ?? ''"
            :placeholder="below('span')"
            :min="1"
            :max="columns"
            @update:model-value="(value, options) => setSize('span', value, options)"
          />
          <NumberField
            label="Rows"
            :model-value="slot.rows?.[editor.breakpoint] ?? ''"
            :placeholder="below('rows')"
            :min="1"
            @update:model-value="(value, options) => setSize('rows', value, options)"
          />
        </div>
        <BaseCaption text="Left empty, it takes the size below." />
      </EditorSection>

      <EditorSection label="What fills it" :changed="overridden('fill', 'pin')">
        <template v-if="overridden('fill', 'pin')" #actions>
          <BaseButton
            icon="i-lucide-rotate-ccw"
            size="xs"
            color="warning"
            variant="ghost"
            aria-label="Reset what fills it to the base's"
            @click="reset('fill', 'pin')"
          />
        </template>
        <div class="slot-fields-pair">
          <BaseSelect v-if="!editor.simple" :model-value="mode" :items="MODES" size="xs" aria-label="What fills it" @update:model-value="setMode" />
          <NumberField v-if="mode === 'take'" label="Takes" :model-value="slot.fill?.take ?? 1" :min="1" @update:model-value="setTake" />
        </div>
        <BaseSelect
          v-if="mode === 'pin'"
          :model-value="slot.pin"
          :items="itemItems"
          size="xs"
          aria-label="Which item"
          @update:model-value="set('pin', $event)"
        />
        <template v-else>
          <BaseCaption v-if="!fillWidgets.length" text="Any widget's items: drag a widget on from Insert to take only its." />
          <ul v-else class="slot-fields-widgets" aria-label="The widgets it takes the items of">
            <li v-for="entry in fillWidgets" :key="entry.widget" class="slot-fields-widget">
              <span class="slot-fields-widget-name">{{ entry.label }}</span>
              <BaseTooltip :text="`Takes ${entry.takes} of the samples`">
                <BaseBadge :label="String(entry.takes)" size="sm" color="neutral" variant="soft" />
              </BaseTooltip>
              <BaseTooltip v-if="entry.filters" :text="onlyTip(entry)">
                <BaseButton
                  icon="i-lucide-filter"
                  size="xs"
                  :color="entry.only ? 'primary' : 'neutral'"
                  :variant="entry.only ? 'soft' : 'ghost'"
                  :aria-pressed="!!entry.only"
                  :aria-label="`Only the items ${entry.label} suits`"
                  @click="set('fill', setFillOnly(slot.fill, entry.widget, !entry.only))"
                />
              </BaseTooltip>
              <BaseButton
                icon="i-lucide-x"
                size="xs"
                color="neutral"
                variant="ghost"
                :aria-label="`Stop taking ${entry.label}'s items`"
                @click="set('fill', removeFillWidget(slot.fill, entry.widget))"
              />
            </li>
          </ul>
          <template v-if="!editor.simple">
            <BaseCaption text="Takes items when…" />
            <MatchFields :rules="rules" :samples="takenSamples" @update:rules="setRules" />
          </template>
        </template>
      </EditorSection>

      <EditorSection v-if="!editor.simple" label="What draws each item" :changed="overridden('widget', 'variant')">
        <BaseSelect
          :model-value="slot.widget ?? ANY"
          :items="widgetItems"
          size="xs"
          aria-label="Its widget"
          @update:model-value="set('widget', $event === ANY ? undefined : $event)"
        />
        <BaseSelect
          v-if="slot.widget"
          :model-value="slot.variant ?? ANY"
          :items="variantItems"
          size="xs"
          aria-label="Its variant"
          @update:model-value="set('variant', $event === ANY ? undefined : $event)"
        />
      </EditorSection>
    </div>
  </div>
</template>

<style scoped>
.slot-fields {
  display: flex;
  min-height: 0;
  flex-direction: column;
}

.slot-fields-name {
  min-width: 0;
  flex: 1;
  font-family: var(--editor-font-mono);
}

.slot-fields-variant {
  padding: 0.5rem 0.75rem;
  color: var(--editor-warning);
}

.slot-fields-body {
  min-height: 0;
  overflow-y: auto;
}

.slot-fields-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.slot-fields-widgets {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.slot-fields-widget {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
}

.slot-fields-widget-name {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
