<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import { useTimeoutFn } from '@vueuse/core'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
  FocusScope,
} from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import BaseInput from '../BaseInput/BaseInput.vue'
import { useFieldSize, useFormField } from '../../../composables/useFormField'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import { DURATION_FAST } from '../../../utils/durations'
import { filterGroups, labelFor, optionsIn, selectGroups } from '../../../utils/selectItems'
import type { BaseSelectValue } from '../../../types/base'
import type { BaseComboboxProps } from './scripts/BaseCombobox.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseComboboxProps>(), {
  trailingIcon: 'i-lucide-chevron-down',
  color: 'primary',
  variant: 'outline',
  createItem: false,
  searchInput: true,
  portal: true,
})
const value = defineModel<BaseSelectValue | BaseSelectValue[]>()
const open = defineModel<boolean>('open', { default: false })
const searchTerm = defineModel<string>('searchTerm', { default: '' })
const emit = defineEmits<{ create: [label: string] }>()
const field = useFormField()
const fieldSize = useFieldSize(() => props.size)
const portalTarget = usePortalTarget()
const labels = useLabels()

const id = useId()
const triggerId = computed(() => field?.id ?? `base-combobox-${id}`)
const listboxId = `base-combobox-listbox-${id}`

const groups = computed(() => selectGroups(props.items))
const shownGroups = computed(() => filterGroups(groups.value, searchTerm.value))
const createsAlways = computed(() => props.createItem === 'always' || (typeof props.createItem === 'object' && props.createItem.when === 'always'))
const createsAtTop = computed(() => typeof props.createItem === 'object' && props.createItem.position === 'top')
const offersCreating = computed(() => {
  if (!props.createItem || !searchTerm.value) return false
  const shown = optionsIn(shownGroups.value)
  return createsAlways.value ? !shown.some((option) => option.value === searchTerm.value) : !shown.length
})

// Never `undefined`, which Reka UI takes for a combobox that keeps its own value.
const picked = computed({
  get: () => value.value ?? (props.multiple ? [] : ''),
  set: (next: BaseSelectValue | BaseSelectValue[]) => {
    value.value = next
    searchTerm.value = ''
  },
})
const pickedLabel = computed(() => {
  if (!Array.isArray(value.value)) return labelFor(groups.value, value.value)
  return (
    value.value
      .map((each) => labelFor(groups.value, each))
      .filter(Boolean)
      .join(', ') || undefined
  )
})
const searchPlaceholder = computed(() => (typeof props.searchInput === 'object' && props.searchInput.placeholder) || labels.value.comboboxSearch)
const createLabel = computed(() => fillLabel(labels.value.comboboxCreate, { term: searchTerm.value }))
const content = computed(() => ({ side: 'bottom' as const, sideOffset: 8, collisionPadding: 8, ...props.content }))

// What's typed is emptied once the list has closed, so it doesn't change as it goes.
const emptying = useTimeoutFn(() => (searchTerm.value = ''), DURATION_FAST, { immediate: false })
watch(open, (isOpen) => (isOpen ? emptying.stop() : emptying.start()))

const root = ref<{ highlightFirstItem?: () => void }>()
// Its items change as what's typed is added to them: the first is the one Enter picks.
watch(
  () => props.items,
  async () => {
    if (!open.value || !props.createItem) return
    await nextTick()
    root.value?.highlightFirstItem?.()
  },
  { flush: 'post' },
)

const trigger = useTemplateRef<{ $el: HTMLElement }>('trigger')
const el = computed(() => trigger.value?.$el)
const focus = (options?: FocusOptions) => el.value?.focus(options)
defineExpose({ el, focus })

function openFromKeys(event: KeyboardEvent) {
  if (open.value) return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).click()
}

function create(event: Event) {
  event.preventDefault()
  event.stopPropagation()
  emit('create', searchTerm.value)
}

const focusScope = ref<InstanceType<typeof FocusScope>>()
// Focus stays in its list while it's open: on its search, or the list itself without one.
function keepFocusIn(event: Event) {
  const scope = focusScope.value?.$el as HTMLElement | undefined
  if (event.defaultPrevented || scope?.parentElement?.dataset.state !== 'open') return
  event.preventDefault()
  const search = props.searchInput ? scope.querySelector<HTMLElement>('[data-slot="input"] input') : null
  ;(search ?? scope).focus({ preventScroll: true })
}

// Closed by something else taking the focus, it leaves the focus there, not back on its button.
function leaveFocus(event: Event) {
  const focused = document.activeElement
  if (focused && focused !== document.body && !(event.target as HTMLElement).contains(focused)) event.preventDefault()
}
</script>

<template>
  <ComboboxRoot
    ref="root"
    v-model="picked"
    v-model:open="open"
    :multiple="multiple"
    :disabled="disabled"
    ignore-filter
    :reset-search-term-on-blur="false"
    :reset-search-term-on-select="false"
    as-child
  >
    <ComboboxAnchor as-child>
      <ComboboxTrigger
        :id="triggerId"
        ref="trigger"
        tabindex="0"
        :aria-describedby="field?.describedBy.value"
        :aria-invalid="field?.invalid.value || undefined"
        :aria-controls="listboxId"
        v-bind="{ 'aria-label': undefined, ...$attrs }"
        data-slot="base"
        :data-color="color"
        :data-size="fieldSize"
        :data-variant="variant"
        :data-leading="icon ? '' : undefined"
        :class="['base-combobox', ui?.base]"
        @keydown.down="openFromKeys"
        @keydown.up="openFromKeys"
      >
        <span v-if="icon" data-slot="leading" :class="['base-combobox-leading', ui?.leading]">
          <BaseIcon :name="icon" data-slot="leadingIcon" :class="['base-combobox-icon', ui?.leadingIcon]" />
        </span>
        <span v-if="pickedLabel !== undefined" data-slot="value" :class="['base-combobox-value', ui?.value]">{{ pickedLabel }}</span>
        <span v-else data-slot="placeholder" :class="['base-combobox-value', 'base-combobox-placeholder', ui?.placeholder]">{{
          placeholder ?? ' '
        }}</span>
        <span data-slot="trailing" :class="['base-combobox-trailing', ui?.trailing]">
          <BaseIcon :name="trailingIcon" data-slot="trailingIcon" :class="['base-combobox-icon', ui?.trailingIcon]" />
        </span>
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxPortal :to="portalTarget" :disabled="!portal">
      <ComboboxContent
        position="popper"
        v-bind="content"
        :role="undefined"
        :aria-orientation="undefined"
        :aria-multiselectable="undefined"
        data-slot="content"
        :data-size="fieldSize"
        :class="['base-combobox-content', ui?.content]"
        @focus-outside="keepFocusIn"
      >
        <FocusScope
          ref="focusScope"
          loop
          data-slot="focusScope"
          :class="['base-combobox-focus-scope', ui?.focusScope]"
          @unmount-auto-focus="leaveFocus"
        >
          <ComboboxInput v-if="searchInput" v-model="searchTerm" :display-value="() => searchTerm" :aria-controls="listboxId" as-child>
            <BaseInput
              v-model="searchTerm"
              autofocus
              autocomplete="off"
              :size="fieldSize"
              variant="none"
              :placeholder="searchPlaceholder"
              data-slot="input"
              :class="['base-combobox-input', ui?.input]"
              @change.stop
            />
          </ComboboxInput>
          <ComboboxEmpty data-slot="empty" :class="['base-combobox-empty', ui?.empty]">{{ empty ?? labels.comboboxEmpty }}</ComboboxEmpty>
          <div
            :id="listboxId"
            role="listbox"
            :aria-labelledby="triggerId"
            :aria-multiselectable="!!multiple"
            aria-orientation="vertical"
            data-slot="viewport"
            :class="['base-combobox-viewport', ui?.viewport]"
          >
            <ComboboxGroup v-if="offersCreating && createsAtTop" data-slot="group" :class="['base-combobox-group', ui?.group]">
              <ComboboxItem :value="searchTerm" data-slot="item" :class="['base-combobox-item', ui?.item]" @select="create">
                <span data-slot="itemLabel" :class="['base-combobox-item-label', ui?.itemLabel]">{{ createLabel }}</span>
              </ComboboxItem>
            </ComboboxGroup>
            <ComboboxGroup v-for="(group, at) in shownGroups" :key="at" data-slot="group" :class="['base-combobox-group', ui?.group]">
              <template v-for="(entry, index) in group" :key="index">
                <ComboboxLabel v-if="entry.type === 'label'" data-slot="label" :class="['base-combobox-label', ui?.label]">{{
                  entry.label
                }}</ComboboxLabel>
                <ComboboxSeparator v-else-if="entry.type === 'separator'" data-slot="separator" :class="['base-combobox-separator', ui?.separator]" />
                <ComboboxItem v-else :value="entry.value" :disabled="entry.disabled" data-slot="item" :class="['base-combobox-item', ui?.item]">
                  <BaseIcon
                    v-if="entry.icon"
                    :name="entry.icon"
                    data-slot="itemLeadingIcon"
                    :class="['base-combobox-item-icon', 'base-combobox-item-leading-icon', ui?.itemLeadingIcon]"
                  />
                  <span data-slot="itemWrapper" :class="['base-combobox-item-wrapper', ui?.itemWrapper]">
                    <span data-slot="itemLabel" :class="['base-combobox-item-label', ui?.itemLabel]">{{ entry.label }}</span>
                    <span v-if="entry.description" data-slot="itemDescription" :class="['base-combobox-item-description', ui?.itemDescription]">{{
                      entry.description
                    }}</span>
                  </span>
                  <span data-slot="itemTrailing" :class="['base-combobox-item-trailing', ui?.itemTrailing]">
                    <ComboboxItemIndicator as-child>
                      <BaseIcon name="i-lucide-check" data-slot="itemTrailingIcon" :class="['base-combobox-item-icon', ui?.itemTrailingIcon]" />
                    </ComboboxItemIndicator>
                  </span>
                </ComboboxItem>
              </template>
            </ComboboxGroup>
            <ComboboxGroup v-if="offersCreating && !createsAtTop" data-slot="group" :class="['base-combobox-group', ui?.group]">
              <ComboboxItem :value="searchTerm" data-slot="item" :class="['base-combobox-item', ui?.item]" @select="create">
                <span data-slot="itemLabel" :class="['base-combobox-item-label', ui?.itemLabel]">{{ createLabel }}</span>
              </ComboboxItem>
            </ComboboxGroup>
          </div>
        </FocusScope>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>

<style src="./styles/BaseCombobox.list.css"></style>
