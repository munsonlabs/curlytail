<script setup lang="ts">
import { computed } from 'vue'
import type { BlockSpec, Kit, PropSpec, TreeNode, ValueInScope } from '@curlytail/core'
import { isComponent } from '@curlytail/core/editing'
import { ownIconSet } from '@curlytail/sdk/checks'
import { IconSetSelect, LibraryImagePicker, StudioIconPicker, useStudio } from '@curlytail/editor'
import {
  BaseBadge,
  BaseButton,
  BaseCombobox,
  BaseDropdownMenu,
  BaseInput,
  BaseSelect,
  BaseSwitch,
  BaseTooltip,
  EditorSection,
  EditorSegmented,
  InspectorRow,
  NumberField,
  SuggestInput,
  usePending,
} from '@curlytail/pegboard'
import { asItems, bindableFor, propLabel } from './fieldLabels'
import type { NodeEdits } from './nodeEdits'
import { simpleOffer } from './simpleStyle'
import SlotNameRow from './SlotNameRow.vue'
import SlotPickRow from './SlotPickRow.vue'
import { isColour, swatchFor, tokenProps, tokensFor } from './styleTokens'
import { isSlot } from '../model/slots'

const props = defineProps<{
  node: TreeNode
  spec: BlockSpec
  values: readonly ValueInScope[]
  edit: NodeEdits
  kit: Kit
  changed?: string
  except: readonly string[]
  simple?: boolean
  // Its container's slots that take it, when the container has named ones (`slotChoices`).
  slots?: readonly (string | undefined)[]
  container?: string
}>()
const open = defineModel<boolean>('open', { default: true })

// Any block's prop of icons, a kit's own too, picks from the library's icons, or the node's own set's.
const pickerOf = (name: string) => props.spec.props[name]?.format ?? (props.node.type === 'Image' && name === 'src' ? 'image' : undefined)
const iconSet = computed(() => ownIconSet(props.node, props.kit))

// A Widget block names another of the library's widgets, and one of its variants, from those there are.
const studio = useStudio()
function choicesOf(name: string): { label: string; value: string }[] | undefined {
  if (props.node.type !== 'Widget') return undefined
  const named = studio.widgets.find((widget) => widget.id === props.node.props?.widget)
  if (name === 'variant') return named?.variants?.map((variant) => ({ label: variant.id, value: variant.id }))
  if (name !== 'widget') return undefined
  return studio.widgets
    .filter((widget) => !isComponent(widget) && widget.id !== studio.selectedId)
    .map((widget) => ({ label: widget.name ?? widget.id, value: widget.id }))
}

const binding = usePending(() => props.node.id)
const revealed = usePending(() => props.node.id)
const isBound = (name: string) => !!props.node.bind?.[name] || binding.has(name)
const valueOf = (name: string) => props.node.props?.[name]
const BOUND_ONLY = ['object', 'list', 'action']

// Simple: words, pictures and choices, and what's bound, never a value only data gives.
const simpleShows = (name: string, prop: PropSpec) =>
  isBound(name) || (!BOUND_ONLY.includes(prop.type) && (!!prop.accepts?.length || prop.type === 'enum' || valueOf(name) !== undefined))
// What the block draws from data and its choices always; the rest once set, or asked for from +.
const fullShows = (name: string, prop: PropSpec) =>
  !!prop.accepts?.length ||
  prop.type === 'enum' ||
  valueOf(name) !== undefined ||
  isBound(name) ||
  revealed.has(name) ||
  props.edit.overridden('props', name) ||
  props.edit.overridden('bind', name)
const shows = (name: string, prop: PropSpec) => (props.simple ? simpleShows(name, prop) : fullShows(name, prop))

// A Slot's name is its own row: refused when it would clash.
const isSlotNode = computed(() => isSlot(props.node))
const ownProps = computed(() =>
  Object.entries(props.spec.props).filter(([name]) => !props.except.includes(name) && !(isSlotNode.value && name === 'name')),
)
const picksSlot = computed(() => !!props.slots?.length && !!props.container)
// In Simple, what the block says Simple offers (`inspector.simple.props`) when it says, and what's bound.
const offeredProps = computed(() => (props.simple ? simpleOffer(props.spec).props : undefined))
const shownProps = computed(() =>
  offeredProps.value
    ? ownProps.value.filter(([name]) => offeredProps.value!.includes(name) || isBound(name))
    : ownProps.value.filter(([name, prop]) => shows(name, prop)),
)
const moreProps = computed(() =>
  ownProps.value.filter(([name, prop]) => !shows(name, prop)).map(([name]) => ({ label: propLabel(name), onSelect: () => revealed.add(name) })),
)

const setFixed = (name: string, value: unknown) => props.edit.set('props', name, value === '' ? undefined : value)
const setNumber = (name: string, value: string | number) => setFixed(name, value === '' || Number.isNaN(Number(value)) ? undefined : Number(value))
const textOf = (event: Event) => (event.target as HTMLInputElement).value

function bind(name: string, path: unknown) {
  binding.remove(name)
  props.edit.bindProp(name, typeof path === 'string' ? path : undefined)
}
function unbind(name: string) {
  binding.remove(name)
  props.edit.bindProp(name, undefined)
}

const overridden = (name: string) => props.edit.overridden('props', name) || props.edit.overridden('bind', name)
// In a variant, what it changes; in the base, a fixed value that isn't the default (a bound one's is its fallback's row).
const isChanged = (name: string, prop: PropSpec) =>
  overridden(name) || (!isBound(name) && valueOf(name) !== undefined && valueOf(name) !== prop.default)
const resetProp = (name: string) => (overridden(name) ? props.edit.resetProp(name) : props.edit.set('props', name, undefined))
const segments = (prop: PropSpec) => (prop.options ?? []).map((option) => ({ value: option, label: option }))
const styleLike = computed(() => tokenProps(props.spec))
const colourOf = (value: string) => swatchFor(value, props.kit)
</script>

<template>
  <EditorSection
    v-if="(simple ? shownProps.length : ownProps.length) || isSlotNode || picksSlot"
    v-model:open="open"
    label="Content"
    :changed="changed"
  >
    <template v-if="moreProps.length && !simple" #actions>
      <BaseDropdownMenu :items="moreProps" :content="{ align: 'end' }">
        <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Set another property" />
      </BaseDropdownMenu>
    </template>
    <SlotNameRow v-if="isSlotNode" :node="node" :edit="edit" />
    <SlotPickRow v-if="picksSlot" :node="node" :container="container!" :slots="slots!" :edit="edit" />
    <template v-for="[name, prop] in shownProps" :key="name">
      <InspectorRow
        :label="propLabel(name)"
        :name="name"
        :data-prop="name"
        :changed="isChanged(name, prop)"
        :reset-label="overridden(name) ? 'Changed in this variant: reset to the base' : 'Reset to the default'"
        @reset="resetProp(name)"
      >
        <template #default="{ id }">
          <BaseBadge
            v-if="simple && isBound(name)"
            class="content-section-from"
            icon="i-lucide-link"
            :label="node.bind?.[name]"
            color="primary"
            variant="soft"
            size="sm"
            :title="`Comes from ${node.bind?.[name]}: change it in Full`"
          />
          <BaseCombobox
            v-else-if="isBound(name)"
            :model-value="node.bind?.[name]"
            :items="asItems(bindableFor(values, prop.accepts ?? []))"
            placeholder="Pick a value"
            icon="i-lucide-link"
            size="xs"
            variant="soft"
            class="content-section-bound"
            :aria-label="`${propLabel(name)} comes from`"
            @update:model-value="bind(name, $event)"
          />
          <BaseSwitch
            v-else-if="prop.type === 'boolean'"
            :id="id"
            size="sm"
            :model-value="Boolean(valueOf(name) ?? prop.default)"
            @update:model-value="setFixed(name, $event)"
          />
          <EditorSegmented
            v-else-if="prop.type === 'enum' && (prop.options?.length ?? 0) <= 3"
            :model-value="String(valueOf(name) ?? prop.default)"
            :items="segments(prop)"
            :label="propLabel(name)"
            fill
            @update:model-value="setFixed(name, $event)"
          />
          <BaseSelect
            v-else-if="prop.type === 'enum'"
            :id="id"
            size="xs"
            variant="soft"
            :items="[...(prop.options ?? [])]"
            :model-value="String(valueOf(name) ?? prop.default)"
            @update:model-value="setFixed(name, $event)"
          />
          <BaseSelect
            v-else-if="choicesOf(name)?.length"
            :id="id"
            size="xs"
            variant="soft"
            :items="choicesOf(name)"
            :placeholder="name === 'widget' ? 'The one its data matches' : 'By its rules'"
            :model-value="valueOf(name) as string | undefined"
            @update:model-value="setFixed(name, $event)"
          />
          <BaseInput v-else-if="BOUND_ONLY.includes(prop.type)" :id="id" size="xs" variant="soft" disabled placeholder="Bound only" />
          <NumberField
            v-else-if="prop.type === 'number'"
            label="#"
            :name="name"
            :model-value="(valueOf(name) as number | undefined) ?? ''"
            :placeholder="String(prop.default ?? '')"
            @update:model-value="setNumber(name, $event)"
          />
          <SuggestInput
            v-else-if="styleLike.includes(name)"
            :model-value="String(valueOf(name) ?? '')"
            :items="tokensFor(name, kit)"
            :swatch="isColour(name) ? colourOf : undefined"
            :placeholder="String(prop.default ?? '')"
            :aria-label="propLabel(name)"
            size="xs"
            variant="soft"
            @change="setFixed(name, $event.trim())"
          />
          <StudioIconPicker
            v-else-if="pickerOf(name) === 'icon'"
            :label="propLabel(name)"
            :model-value="String(valueOf(name) ?? '')"
            :placeholder="String(prop.default ?? '')"
            :base="iconSet"
            @change="setFixed(name, $event)"
          />
          <IconSetSelect
            v-else-if="pickerOf(name) === 'icon-set'"
            :id="id"
            :label="propLabel(name)"
            :model-value="valueOf(name) as string | undefined"
            @change="setFixed(name, $event)"
          />
          <template v-else>
            <LibraryImagePicker v-if="pickerOf(name) === 'image'" :model-value="String(valueOf(name) ?? '')" @change="setFixed(name, $event)" />
            <BaseInput
              :id="id"
              size="xs"
              variant="soft"
              :model-value="String(valueOf(name) ?? '')"
              :placeholder="String(prop.default ?? '')"
              @change="setFixed(name, textOf($event))"
            />
          </template>
        </template>
        <template v-if="!simple" #actions>
          <BaseTooltip v-if="isBound(name)" text="Unbind: a value of its own">
            <BaseButton icon="i-lucide-unlink" size="xs" color="neutral" variant="ghost" :aria-label="`Unbind ${name}`" @click="unbind(name)" />
          </BaseTooltip>
          <BaseTooltip v-else-if="prop.accepts?.length" :text="`Bind to a value (${prop.accepts.join(' or ')})`">
            <BaseButton icon="i-lucide-link" size="xs" color="neutral" variant="ghost" :aria-label="`Bind ${name}`" @click="binding.add(name)" />
          </BaseTooltip>
        </template>
      </InspectorRow>
      <InspectorRow
        v-if="!simple && node.bind?.[name] && (prop.type === 'string' || prop.type === 'number')"
        label="If it's empty"
        :name="`${propLabel(name)} if it's empty`"
        :changed="valueOf(name) !== undefined"
        reset-label="Show nothing while it's missing"
        @reset="edit.set('props', name, undefined)"
      >
        <template #default="{ id }">
          <BaseInput
            :id="id"
            size="xs"
            variant="soft"
            placeholder="Nothing"
            :model-value="String(valueOf(name) ?? '')"
            :aria-label="`${propLabel(name)} if it's empty`"
            @change="setFixed(name, textOf($event))"
          />
        </template>
      </InspectorRow>
    </template>
  </EditorSection>
</template>

<style scoped>
/* What it's bound to reads as data, not as a value typed in. */
:deep(.content-section-bound) {
  --base-combobox-soft-background: var(--editor-primary-soft);
  --base-combobox-soft-hover-background: color-mix(in oklab, var(--editor-primary) 15%, transparent);
  color: var(--editor-primary);
  font-family: var(--editor-font-mono);
}
:deep(.content-section-bound .base-combobox-icon) {
  color: inherit;
}

.content-section-from {
  max-width: 100%;
}
</style>
