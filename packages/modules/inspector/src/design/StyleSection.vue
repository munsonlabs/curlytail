<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Kit, TokenValues, TreeNode, ValueInScope } from '@curlytail/core'
import { STATE_LABELS, STATE_PROPERTIES, STATES, blockTokens } from '@curlytail/core/editing'
import type { BaseMenuItem, ScrubChange } from '@curlytail/pegboard'
import {
  BaseButton,
  BaseCombobox,
  BaseDropdownMenu,
  BaseInput,
  BaseTooltip,
  BoxSides,
  ColourSwatch,
  EditorSection,
  EditorSegmented,
  InspectorRow,
  SuggestInput,
  usePending,
} from '@curlytail/pegboard'
import type { StyleField } from '../types'
import { asItems, bindableFor } from './fieldLabels'
import type { NodeEdits } from './nodeEdits'
import { styleState } from './styleState'
import {
  boxChange,
  canScrub,
  isColour,
  stepStyle,
  startingValue,
  ownTokenLabel,
  STYLE_GROUPS,
  styleRows,
  swatchFor,
  themedValue,
  tokensFor,
  typedStyle,
} from './styleTokens'

const props = defineProps<{
  node: TreeNode
  edit: NodeEdits
  kit: Kit
  values: readonly ValueInScope[]
  label?: string
  vars?: TokenValues
  changed?: string
}>()
const open = defineModel<boolean>('open', { default: true })

const field = computed(() => styleState.value)
const inState = computed(() => field.value !== 'style')
watch(
  () => props.node.id,
  () => (styleState.value = 'style'),
)
const states = computed(() => [
  { value: 'style', label: 'Default' },
  ...STATES.map((state) => ({ value: state, label: STATE_LABELS[state], dot: !!props.node[state] })),
])
const pickState = (value: string) => (styleState.value = value as StyleField)

// A block's own tokens are rows of their own, set or not: each shows what it is now till the node sets it.
const ownTokens = computed(() => (inState.value ? [] : blockTokens(props.kit, props.node.type).map((name) => `--w-${name}`)))
const sections = computed(() => [
  { id: 'style', rows: styleRows(props.node, field.value, ownTokens.value) },
  ...(ownTokens.value.length
    ? [
        {
          id: 'own',
          label: `${props.label ?? props.node.type}’s own`,
          rows: ownTokens.value.map((token) => [token, current(token)] as const),
        },
      ]
    : []),
])
const rows = computed(() => sections.value[0]!.rows)
const current = (property: string) => props.node[field.value]?.[property]
const set = (property: string, value: unknown) => props.edit.set(field.value, property, value === '' ? undefined : value)
const colourOf = (value: string) => swatchFor(value, props.kit, props.vars)
const isStateProperty = (property: string) => (STATE_PROPERTIES as readonly string[]).includes(property)
const placeholderOf = (property: string) =>
  ownTokens.value.includes(property) ? themedValue(property, props.kit, props.vars) : tokensFor(property, props.kit)[0]

const binding = usePending(() => props.node.id)
const isBound = (property: string) => !inState.value && (!!props.node.bindStyle?.[property] || binding.has(property))
const bindable = computed(() => asItems(bindableFor(props.values, ['string', 'number'])))
function bindTo(property: string, path: unknown) {
  binding.remove(property)
  props.edit.bindStyle(property, typeof path === 'string' ? path : undefined)
}

// A state starts from what the node has, so changing it is a nudge from there.
function add(property: string) {
  if (!property || current(property) !== undefined || (inState.value && !isStateProperty(property))) return
  props.edit.set(field.value, property, inState.value ? (props.node.style?.[property] ?? startingValue(property)) : startingValue(property))
}

const addItems = computed((): BaseMenuItem[][] =>
  inState.value
    ? [
        [
          { type: 'label', label: `${STATE_LABELS[field.value as keyof typeof STATE_LABELS]} can change` },
          ...STATE_PROPERTIES.filter((property) => current(property) === undefined).map((property) => ({
            label: property,
            onSelect: () => add(property),
          })),
        ],
      ]
    : STYLE_GROUPS.map((group) => [
        { type: 'label' as const, label: group.label },
        ...group.properties
          .filter((property) => current(property) === undefined)
          .map((property) => ({ label: property, onSelect: () => add(property) })),
      ]),
)

const typed = ref('')
const typedNote = ref('')
watch(typed, () => (typedNote.value = ''))
function addTyped() {
  const property = typed.value.trim()
  if (!property) return
  if (inState.value && !isStateProperty(property)) return void (typedNote.value = `A state changes only ${STATE_PROPERTIES.join(', ')}.`)
  const typedAs = inState.value ? { add: property } : typedStyle(property, props.node, ownTokens.value)
  if ('note' in typedAs) return void (typedNote.value = typedAs.note)
  add(property)
  typed.value = ''
}

let scrubbedFrom: unknown
const scrubTo = (property: string, steps: number, _change: ScrubChange) => {
  const next = stepStyle(property, scrubbedFrom, steps)
  if (next !== undefined) set(property, next)
}
</script>

<template>
  <EditorSection v-model:open="open" label="Style" :changed="changed">
    <template #actions>
      <BaseDropdownMenu :items="addItems" :content="{ align: 'end' }">
        <BaseTooltip text="Add a style: values are offered the theme's tokens first">
          <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Add a style" />
        </BaseTooltip>
      </BaseDropdownMenu>
    </template>
    <EditorSegmented :model-value="field" :items="states" label="Which styles" fill @update:model-value="pickState" />
    <BoxSides
      v-if="!inState"
      :model-value="node.style as Record<string, string | undefined> | undefined"
      :items="tokensFor('padding', kit)"
      @update:model-value="(next) => edit.setAll('style', boxChange(node.style, next))"
    />
    <p v-if="inState && !rows.length" class="style-section-note">
      Nothing changes on {{ field }} yet: add a colour, a shadow or a scale with +, and the canvas shows it.
    </p>
    <template v-for="section in sections" :key="section.id">
      <p v-if="section.label" class="style-section-own editor-label">{{ section.label }}</p>
      <template v-for="[property, value] in section.rows" :key="`${field}.${property}`">
        <InspectorRow
          :label="section.id === 'own' ? ownTokenLabel(property, node.type) : property"
          :name="property"
          :data-style="property"
          code
          :scrubbable="!isBound(property) && canScrub(property, value)"
          @scrub-start="scrubbedFrom = value"
          @scrub="(steps, change) => scrubTo(property, steps, change)"
        >
          <BaseCombobox
            v-if="isBound(property)"
            :model-value="node.bindStyle?.[property]"
            :items="bindable"
            placeholder="Pick a value"
            icon="i-lucide-link"
            size="xs"
            variant="soft"
            class="style-section-bound"
            :aria-label="`${property} comes from`"
            @update:model-value="bindTo(property, $event)"
          />
          <SuggestInput
            v-else
            :model-value="value"
            :items="tokensFor(property, kit)"
            :swatch="isColour(property) ? colourOf : undefined"
            :placeholder="placeholderOf(property)"
            :aria-label="property"
            size="xs"
            variant="soft"
            @change="set(property, $event.trim())"
          >
            <template v-if="isColour(property)" #leading>
              <ColourSwatch
                :model-value="String(value ?? placeholderOf(property) ?? '')"
                :swatches="tokensFor(property, kit)"
                :colour-of="colourOf"
                :label="`${property} colour`"
                @update:model-value="(next) => set(property, next)"
              />
            </template>
          </SuggestInput>
          <template #actions>
            <BaseTooltip v-if="isBound(property)" text="Unbind: the value it has of its own">
              <BaseButton
                icon="i-lucide-unlink"
                size="xs"
                color="neutral"
                variant="ghost"
                :aria-label="`Unbind ${property}`"
                @click="bindTo(property, undefined)"
              />
            </BaseTooltip>
            <BaseTooltip v-else-if="!inState" text="Take it from the data: its value here stays for when the data has none">
              <BaseButton
                icon="i-lucide-link"
                size="xs"
                color="neutral"
                variant="ghost"
                :aria-label="`Bind ${property} to data`"
                @click="binding.add(property)"
              />
            </BaseTooltip>
            <BaseButton
              v-if="value !== undefined && !isBound(property)"
              icon="i-lucide-minus"
              size="xs"
              color="neutral"
              variant="ghost"
              :aria-label="`Remove ${property}`"
              @click="set(property, undefined)"
            />
          </template>
        </InspectorRow>
        <InspectorRow v-if="isBound(property) && node.bindStyle?.[property]" label="If it's empty" :name="`${property} if it's empty`">
          <SuggestInput
            :model-value="value"
            :items="tokensFor(property, kit)"
            :swatch="isColour(property) ? colourOf : undefined"
            :placeholder="placeholderOf(property)"
            :aria-label="`${property} if it's empty`"
            size="xs"
            variant="soft"
            @change="set(property, $event.trim())"
          />
        </InspectorRow>
      </template>
    </template>
    <form @submit.prevent="addTyped">
      <BaseInput
        v-model="typed"
        :placeholder="inState ? 'A property it may change…' : 'Any CSS property…'"
        size="xs"
        variant="ghost"
        icon="i-lucide-plus"
        aria-label="Add a CSS property"
      />
      <p v-if="typedNote" class="style-section-note">{{ typedNote }}</p>
    </form>
  </EditorSection>
</template>

<style scoped>
.style-section-note {
  color: var(--editor-text-dimmed);
}
.style-section-own {
  margin-top: 0.5rem;
}
:deep(.style-section-bound) {
  --base-combobox-soft-background: var(--editor-primary-soft);
  --base-combobox-soft-hover-background: color-mix(in oklab, var(--editor-primary) 15%, transparent);
  color: var(--editor-primary);
  font-family: var(--editor-font-mono);
}
:deep(.style-section-bound .base-combobox-icon) {
  color: inherit;
}
</style>
