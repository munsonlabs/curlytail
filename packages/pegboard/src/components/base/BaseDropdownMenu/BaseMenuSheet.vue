<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { Slot } from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import BaseMenuItemBody from './BaseMenuItemBody.vue'
import BaseMenuLink from './BaseMenuLink.vue'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import { useLabels } from '../../../composables/useLabels'
import { useSheetTrigger } from '../../../composables/useSheetTrigger'
import { sheetGroups } from './scripts/sheetGroups'
import type { BaseMenuItem, BaseMenuItems, BaseMenuParts } from '../../../types/base'

const props = defineProps<{ items?: BaseMenuItems; title?: string; disabled?: boolean; ui?: BaseMenuParts }>()
const open = defineModel<boolean>('open', { default: false })
defineSlots<{ default?: (props: { open: boolean }) => unknown }>()

const labels = useLabels()
const { remember, returnFocus } = useSheetTrigger()
const triggerName = ref('')
const sheetTitle = computed(() => props.title || triggerName.value || labels.value.menu)
const groups = computed(() => sheetGroups(props.items))
const list = useTemplateRef<HTMLElement>('list')

const ROLES = { checkbox: 'menuitemcheckbox', radio: 'menuitemradio' } as const
const roleOf = (item: BaseMenuItem) => (item.type === 'checkbox' || item.type === 'radio' ? ROLES[item.type] : 'menuitem')
const checkable = (item: BaseMenuItem) => item.type === 'checkbox' || item.type === 'radio'

const nameOf = (element: HTMLElement) => element.getAttribute('aria-label') ?? element.textContent?.trim() ?? ''
function toggle(event: MouseEvent) {
  if (props.disabled) return
  remember(event)
  triggerName.value = nameOf(event.currentTarget as HTMLElement)
  open.value = !open.value
}

// As Reka UI's menus do: the item's `onSelect` gets an event of its own, and cancelling it keeps the sheet open.
function choose(item: BaseMenuItem) {
  if (item.disabled) return
  if (item.type === 'checkbox') item.onUpdateChecked?.(!item.checked)
  const selection = new CustomEvent('menu.itemSelect', { cancelable: true })
  item.onSelect?.(selection)
  if (!selection.defaultPrevented) open.value = false
}

const pickable = () => [...(list.value?.querySelectorAll<HTMLElement>('[data-slot="item"]:not([aria-disabled="true"])') ?? [])]
function moveFocus(step: number) {
  const items = pickable()
  const at = items.indexOf(document.activeElement as HTMLElement)
  // With none focused yet, Down starts at the first item and Up at the last.
  const next = at === -1 ? (step > 0 ? 0 : -1) : (at + step) % items.length
  items.at(next)?.focus()
}
function focusEnd(last: boolean) {
  const items = pickable()
  items.at(last ? -1 : 0)?.focus()
}
function focusFirst(event: Event) {
  event.preventDefault()
  focusEnd(false)
}
</script>

<template>
  <Slot
    v-if="$slots.default"
    aria-haspopup="dialog"
    :aria-expanded="open"
    :data-state="open ? 'open' : 'closed'"
    :data-disabled="disabled || undefined"
    @click="toggle"
  >
    <slot :open="open" />
  </Slot>
  <EditorSheet v-model:open="open" :title="sheetTitle" :content="{ onOpenAutoFocus: focusFirst, onCloseAutoFocus: returnFocus }">
    <template #body>
      <div
        ref="list"
        role="menu"
        :aria-label="sheetTitle"
        data-slot="sheet"
        :class="['base-menu-sheet', ui?.sheet]"
        @keydown.down.prevent="moveFocus(1)"
        @keydown.up.prevent="moveFocus(-1)"
        @keydown.home.prevent="focusEnd(false)"
        @keydown.end.prevent="focusEnd(true)"
      >
        <div v-for="(group, at) in groups" :key="at" role="group" data-slot="group" :class="['base-menu-sheet-group', ui?.group]">
          <template v-for="(item, index) in group" :key="index">
            <div v-if="item.type === 'label'" role="presentation" data-slot="label" :class="['base-menu-sheet-label', ui?.label, item.class]">
              <BaseMenuItemBody :item="item" :ui="ui" :trailing="false" />
            </div>
            <div v-else-if="item.type === 'separator'" role="separator" data-slot="separator" :class="['base-menu-sheet-separator', ui?.separator]" />
            <BaseMenuLink
              v-else
              :to="item.to"
              :target="item.target"
              :disabled="item.disabled"
              :role="roleOf(item)"
              :aria-checked="checkable(item) ? !!item.checked : undefined"
              :aria-disabled="item.disabled || undefined"
              data-slot="item"
              :data-color="item.color"
              :data-disabled="item.disabled || undefined"
              :class="['base-menu-sheet-item', ui?.item, item.class]"
              @click="choose(item)"
            >
              <BaseMenuItemBody :item="item" :ui="ui" avatar-size="sm">
                <template #trailing>
                  <BaseIcon
                    v-if="checkable(item) && item.checked"
                    name="i-lucide-check"
                    data-slot="itemTrailingIcon"
                    :class="['base-menu-icon', ui?.itemTrailingIcon]"
                  />
                </template>
              </BaseMenuItemBody>
            </BaseMenuLink>
          </template>
        </div>
      </div>
    </template>
  </EditorSheet>
</template>

<style scoped src="./styles/BaseMenuSheet.css"></style>
