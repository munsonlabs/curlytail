<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Definition } from '@curlytail/core'
import { BaseButton, BaseCommandPalette, BaseDropdownMenu, BasePopover, EditorPill } from '@curlytail/pegboard'
import type { BaseMenuItem, BasePaletteGroup } from '@curlytail/pegboard'
import { isComponent } from '@curlytail/core/editing'
import { useStudio } from '../state/createStudio'
import { deleteRefusal, widgetGroups } from './widgetGroups'

const studio = useStudio()
const open = ref(false)
const nameOf = (widget?: Definition) => (widget ? (widget.name ?? widget.id) : 'No widget')
const marked = computed(() => new Set(studio.published === false ? [] : studio.changed))

function pick(id: string) {
  studio.select(id)
  open.value = false
}

const groups = computed((): BasePaletteGroup[] =>
  widgetGroups(studio.widgets, { kept: studio.kept, shadowed: studio.shadowed }).map((group) => ({
    id: group.id,
    label: group.label,
    items: group.items.map(({ widget, suffix, icon }) => ({
      id: widget.id,
      label: nameOf(widget),
      suffix,
      icon,
      active: widget.id === studio.selectedId,
      ...(marked.value.has(widget.id) && { chip: { color: 'primary' as const } }),
      onSelect: () => pick(widget.id),
    })),
  })),
)

// A page around it draws it by name: it stays, under its id.
const keptAs = computed(() => (studio.selectedId ? studio.kept[studio.selectedId] : undefined))
const refusal = computed(() => (studio.selected ? deleteRefusal(studio.selected, studio.widgets) : undefined))

function removeOpen() {
  const before = studio.widgets
  const removed = studio.selected
  if (!removed || keptAs.value || refusal.value) return
  studio.removeWidget()
  studio.notify.undoable(`Deleted “${nameOf(removed)}”`, () => {
    studio.setWidgets(before)
    studio.select(removed.id)
  })
}

const fromPlugins = computed(() => studio.fromPlugins('widgetMenu').map((item) => ({ ...item, disabled: item.disabled || !studio.selected })))

const more = computed((): BaseMenuItem[][] => {
  const at = studio.widgets.findIndex((widget) => widget.id === studio.selectedId)
  return [
    [
      { label: 'Move earlier', icon: 'i-lucide-arrow-up', disabled: at <= 0, onSelect: () => studio.moveWidget(-1) },
      {
        label: 'Move later',
        icon: 'i-lucide-arrow-down',
        disabled: at < 0 || at === studio.widgets.length - 1,
        onSelect: () => studio.moveWidget(1),
      },
    ],
    [
      { label: 'New widget…', icon: 'i-lucide-plus', onSelect: () => (studio.open.newWidget = true) },
      { label: 'Import…', icon: 'i-lucide-import', onSelect: () => (studio.open.import = true) },
      { label: 'Export…', icon: 'i-lucide-download', onSelect: () => (studio.open.export = true) },
    ],
    ...(fromPlugins.value.length ? [fromPlugins.value] : []),
    [
      keptAs.value
        ? { label: `The page draws it as its ${keptAs.value}`, icon: 'i-lucide-lock', disabled: true }
        : {
            label: studio.selected && isComponent(studio.selected) ? 'Delete this component' : 'Delete this widget',
            icon: 'i-lucide-trash-2',
            color: 'error',
            disabled: at < 0 || !!refusal.value,
            ...(refusal.value && { description: refusal.value }),
            onSelect: removeOpen,
          },
    ],
  ]
})
</script>

<template>
  <EditorPill class="identity-bar" data-top-bar data-tour="identity" role="toolbar" aria-label="Widget">
    <slot />
    <BasePopover v-model:open="open" :content="{ align: 'start', sideOffset: 8, collisionPadding: 12 }">
      <BaseButton
        class="identity-bar-name"
        :class="{ 'identity-bar-name-short': studio.compact >= 7, 'identity-bar-name-shorter': studio.compact >= 9 }"
        :label="nameOf(studio.selected)"
        :trailing-icon="studio.compact >= 6 ? undefined : 'i-lucide-chevrons-up-down'"
        color="neutral"
        variant="ghost"
        aria-label="Widgets"
      />
      <template #content>
        <BaseCommandPalette class="identity-bar-palette" :groups="groups" placeholder="Find a widget…" label="Widgets">
          <template v-if="studio.published === false" #footer>
            <p class="identity-bar-unpublished">Not published yet</p>
          </template>
        </BaseCommandPalette>
      </template>
    </BasePopover>
    <BaseDropdownMenu :items="more" :content="{ align: 'start' }">
      <BaseButton class="identity-bar-more" icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="This widget" />
    </BaseDropdownMenu>
  </EditorPill>
</template>

<style scoped>
.identity-bar {
  gap: 0.375rem;
}
.identity-bar-name {
  --base-button-height: 1.625rem;
  --base-button-radius: 0.375rem;
}
.identity-bar-name-short {
  max-width: 6rem;
}
.identity-bar-name-shorter {
  max-width: 4rem;
}
.identity-bar-palette {
  width: min(22rem, calc(100vw - 2rem));
  max-height: min(24rem, 60vh);
}
.identity-bar-unpublished {
  padding: 0.25rem 0.375rem;
  font-size: 0.75rem;
  line-height: 1rem;
  color: var(--editor-text-muted);
}
</style>
