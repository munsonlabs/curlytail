<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Kit, TokenValues, TreeNode } from '@curlytail/core'
import { STATE_LABELS, STATE_PROPERTIES, STATES } from '@curlytail/core/editing'
import type { BaseMenuItem, ScrubChange } from '@curlytail/pegboard'
import {
  BaseButton,
  BaseDropdownMenu,
  BaseInput,
  BaseTooltip,
  BoxSides,
  ColourSwatch,
  EditorSection,
  EditorSegmented,
  InspectorRow,
  SuggestInput,
} from '@curlytail/pegboard'
import type { StyleField } from '../types'
import type { NodeEdits } from './nodeEdits'
import { styleState } from './styleState'
import { boxChange, canScrub, isBoxSide, isColour, stepStyle, startingValue, STYLE_GROUPS, styleRows, swatchFor, tokensFor } from './styleTokens'

const props = defineProps<{ node: TreeNode; edit: NodeEdits; kit: Kit; vars?: TokenValues }>()
const open = defineModel<boolean>('open', { default: true })

const field = computed(() => styleState.value)
const inState = computed(() => field.value !== 'style')
const editable = computed(() => props.edit.editable('style'))
watch(
  () => props.node.id,
  () => (styleState.value = 'style'),
)
const states = computed(() => [
  { value: 'style', label: 'Default' },
  ...STATES.map((state) => ({ value: state, label: STATE_LABELS[state], dot: !!props.node[state] })),
])
const pickState = (value: string) => (styleState.value = value as StyleField)

const rows = computed(() => styleRows(props.node, field.value))
const current = (property: string) => props.node[field.value]?.[property]
const set = (property: string, value: unknown) => props.edit.set(field.value, property, value === '' ? undefined : value)
const colourOf = (value: string) => swatchFor(value, props.kit, props.vars)
const isStateProperty = (property: string) => (STATE_PROPERTIES as readonly string[]).includes(property)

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
  if (!inState.value && isBoxSide(property)) return void (typedNote.value = 'Padding and margin are the box above: click a side to set it.')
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
  <EditorSection v-model:open="open" label="Style">
    <template v-if="editable" #actions>
      <BaseDropdownMenu :items="addItems" :content="{ align: 'end' }">
        <BaseTooltip text="Add a style: values are offered the theme's tokens first">
          <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Add a style" />
        </BaseTooltip>
      </BaseDropdownMenu>
    </template>
    <p v-if="!editable" class="style-section-note">The base’s, in every variant: change it on the base.</p>
    <template v-else>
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
      <InspectorRow
        v-for="[property, value] in rows"
        :key="`${field}.${property}`"
        :label="property"
        :name="property"
        :data-style="property"
        code
        :scrubbable="canScrub(property, value)"
        @scrub-start="scrubbedFrom = value"
        @scrub="(steps, change) => scrubTo(property, steps, change)"
      >
        <SuggestInput
          :model-value="value"
          :items="tokensFor(property, kit)"
          :swatch="isColour(property) ? colourOf : undefined"
          :placeholder="tokensFor(property, kit)[0]"
          :aria-label="property"
          size="xs"
          variant="soft"
          @change="set(property, $event.trim())"
        >
          <template v-if="isColour(property)" #leading>
            <ColourSwatch
              :model-value="String(value)"
              :swatches="tokensFor(property, kit)"
              :colour-of="colourOf"
              :label="`${property} colour`"
              @update:model-value="(next) => set(property, next)"
            />
          </template>
        </SuggestInput>
        <template #actions>
          <BaseButton
            icon="i-lucide-minus"
            size="xs"
            color="neutral"
            variant="ghost"
            :aria-label="`Remove ${property}`"
            @click="set(property, undefined)"
          />
        </template>
      </InspectorRow>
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
    </template>
  </EditorSection>
</template>

<style scoped>
.style-section-note {
  color: var(--editor-text-dimmed);
}
</style>
