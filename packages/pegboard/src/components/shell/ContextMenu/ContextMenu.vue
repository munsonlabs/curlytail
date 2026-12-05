<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLongPress, useEventListener } from '@vueuse/core'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseKbd from '../../base/BaseKbd/BaseKbd.vue'
import BaseMenuSheet from '../../base/BaseDropdownMenu/BaseMenuSheet.vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import { useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import type { BaseMenuItem } from '../../../types/base'
import type { ContextMenuItem, ContextMenuProps } from './scripts/ContextMenu.types'

const props = withDefaults(defineProps<ContextMenuProps>(), {
  when: () => true,
})
const labels = useLabels()
const menuTitle = computed(() => props.title ?? labels.value.contextMenuTitle)
const at = ref<{ x: number; y: number }>()
const menu = ref<HTMLElement>()

function onContextMenu(event: MouseEvent) {
  if (!props.when(event)) return
  event.preventDefault()
  openAt(event.clientX, event.clientY)
}
// A touch held still for half a second, as a phone has no right-click. A mouse held down is a drag, not this.
const targetElement = computed(() => (typeof props.target === 'function' ? props.target() : props.target))
function onHeld(event: PointerEvent) {
  if (event.pointerType !== 'mouse' && props.when(event)) openAt(event.clientX, event.clientY)
}
onLongPress(targetElement, onHeld, { delay: 500, distanceThreshold: 10 })
const narrow = useNarrowScreen()

function openAt(x: number, y: number) {
  at.value = { x, y }
}
const reference = computed(() => {
  const point = at.value
  return point && { getBoundingClientRect: () => new DOMRect(point.x, point.y, 0, 0) }
})
const groups = computed(() => props.items.filter((group) => group.length))
const sheetItems = computed(() => groups.value as BaseMenuItem[][])
const close = (open: boolean) => open || (at.value = undefined)

function choose(item: ContextMenuItem) {
  at.value = undefined
  if (!item.disabled) item.onSelect?.()
}
function moveFocus(step: number) {
  const items = [...(menu.value?.querySelectorAll<HTMLElement>('.context-menu-item:not(:disabled)') ?? [])]
  const at = items.indexOf(document.activeElement as HTMLElement)
  // With none focused yet, Down starts at the first item and Up at the last.
  const next = at === -1 ? (step > 0 ? 0 : -1) : (at + step) % items.length
  items.at(next)?.focus()
}

useEventListener(targetElement, 'contextmenu', onContextMenu)
defineExpose({ openAt })
</script>

<template>
  <BaseMenuSheet v-if="narrow" :open="!!at" :items="sheetItems" :title="menuTitle" :ui="ui" @update:open="close" />
  <BasePopover
    v-else
    :open="!!at"
    :reference="reference"
    :content="{ side: 'bottom', align: 'start', sideOffset: 2, collisionPadding: 12, 'aria-label': menuTitle }"
    @update:open="(open?: boolean) => close(!!open)"
  >
    <template #content>
      <div
        ref="menu"
        data-slot="content"
        :class="['context-menu', ui?.content]"
        role="menu"
        @contextmenu.prevent
        @keydown.down.prevent="moveFocus(1)"
        @keydown.up.prevent="moveFocus(-1)"
      >
        <template v-for="(group, index) in groups" :key="index">
          <div v-if="index" data-slot="separator" :class="['context-menu-separator', ui?.separator]" role="separator" />
          <button
            v-for="item in group"
            :key="item.label"
            type="button"
            role="menuitem"
            data-slot="item"
            :class="['context-menu-item', ui?.item]"
            :data-color="item.color"
            :disabled="item.disabled"
            @click="choose(item)"
          >
            <BaseIcon v-if="item.icon" :name="item.icon" data-slot="itemLeadingIcon" :class="['context-menu-item-icon', ui?.itemLeadingIcon]" />
            <span data-slot="itemLabel" :class="['context-menu-item-label', ui?.itemLabel]">{{ item.label }}</span>
            <span v-if="item.kbds" data-slot="itemTrailingKbds" :class="['context-menu-item-kbds', ui?.itemTrailingKbds]"
              ><BaseKbd v-for="key in item.kbds" :key="key" :value="key" size="sm"
            /></span>
          </button>
        </template>
      </div>
    </template>
  </BasePopover>
</template>

<style scoped src="./styles/ContextMenu.css"></style>
