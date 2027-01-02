<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Definition } from '@curlytail/core'
import { BaseButton, BaseCommandPalette, BaseDropdownMenu, BasePopover, EditorPill } from '@curlytail/pegboard'
import type { BaseMenuItem, BasePaletteGroup } from '@curlytail/pegboard'
import { isComponent } from '@curlytail/core/definitions'
import { useEditor } from '../state/createEditor'
import { deleteRefusal, widgetGroups } from './widgetGroups'

const editor = useEditor()
const open = ref(false)
const search = ref('')
const nameOf = (widget?: Definition) => (widget ? (widget.name ?? widget.id) : 'No widget')
const marks = computed(() => editor.fromPlugins('widgetMarks'))
// Each widget a plugin marks, with what the plugin says beside it, if anything.
const marked = computed(() => new Map(marks.value.flatMap(({ marked, label }) => marked.map((id) => [id, label] as const))))
const notes = computed(() => marks.value.flatMap((each) => (each.note ? [each.note] : [])))

function pick(id: string) {
  editor.select(id)
  open.value = false
}

const groups = computed((): BasePaletteGroup[] =>
  widgetGroups(editor.widgets, { kept: editor.kept, shadowed: editor.shadowed }).map((group) => ({
    id: group.id,
    label: group.label,
    items: group.items.map(({ widget, suffix, icon }) => ({
      id: widget.id,
      label: nameOf(widget),
      suffix: marked.value.get(widget.id) ?? suffix,
      icon,
      active: widget.id === editor.selectedId,
      ...(marked.value.has(widget.id) && { chip: { color: 'primary' as const } }),
      onSelect: () => pick(widget.id),
    })),
  })),
)

// A page around it draws it by name: it stays, under its id.
const keptAs = computed(() => (editor.selectedId ? editor.kept[editor.selectedId] : undefined))
const refusal = computed(() => (editor.selected ? deleteRefusal(editor.selected, editor.widgets) : undefined))

function removeOpen() {
  const before = editor.widgets
  const removed = editor.selected
  if (!removed || keptAs.value || refusal.value) return
  editor.removeWidget()
  editor.notify.undoable(`Deleted “${nameOf(removed)}”`, () => {
    editor.setWidgets(before)
    editor.select(removed.id)
  })
}

const fromPlugins = computed(() => editor.fromPlugins('widgetMenu').map((item) => ({ ...item, disabled: item.disabled || !editor.selected })))

// Run from the foot of the list, each closes the list too.
const closing = (groups: BaseMenuItem[][]): BaseMenuItem[][] =>
  groups.map((group) =>
    group.map((item) => ({
      ...item,
      ...(item.onSelect && {
        onSelect: (event: Event) => {
          open.value = false
          item.onSelect!(event)
        },
      }),
    })),
  )

const more = computed((): BaseMenuItem[][] => closing(menuGroups()))
function menuGroups(): BaseMenuItem[][] {
  const at = editor.widgets.findIndex((widget) => widget.id === editor.selectedId)
  return [
    [
      { label: 'Move earlier', icon: 'i-lucide-arrow-up', disabled: at <= 0, onSelect: () => editor.moveWidget(-1) },
      {
        label: 'Move later',
        icon: 'i-lucide-arrow-down',
        disabled: at < 0 || at === editor.widgets.length - 1,
        onSelect: () => editor.moveWidget(1),
      },
    ],
    [
      { label: 'Import…', icon: 'i-lucide-import', onSelect: () => (editor.open.import = true) },
      { label: 'Export…', icon: 'i-lucide-download', onSelect: () => (editor.open.export = true) },
    ],
    ...(fromPlugins.value.length ? [fromPlugins.value] : []),
    [
      keptAs.value
        ? { label: `The page draws it as its ${keptAs.value}`, icon: 'i-lucide-lock', disabled: true }
        : {
            label: editor.selected && isComponent(editor.selected) ? 'Delete this component' : 'Delete this widget',
            icon: 'i-lucide-trash-2',
            color: 'error',
            disabled: at < 0 || !!refusal.value,
            ...(refusal.value && { description: refusal.value }),
            onSelect: removeOpen,
          },
    ],
  ]
}

function create() {
  open.value = false
  editor.open.newWidget = true
}
const component = computed(() => !!editor.selected && isComponent(editor.selected))
</script>

<template>
  <EditorPill class="identity-bar" data-top-bar data-tour="identity" role="toolbar" aria-label="Widget">
    <slot />
    <BasePopover v-model:open="open" :content="{ align: 'start', sideOffset: 8, collisionPadding: 12 }">
      <BaseButton
        class="identity-bar-name"
        :class="{ 'identity-bar-name-short': editor.compact >= 5, 'identity-bar-name-shorter': editor.compact >= 7 }"
        :label="nameOf(editor.selected)"
        :icon="component && editor.compact < 7 ? 'i-lucide-puzzle' : undefined"
        :trailing-icon="editor.compact >= 7 ? undefined : 'i-lucide-chevrons-up-down'"
        color="neutral"
        variant="ghost"
        aria-label="Widgets"
      />
      <template #content>
        <BaseCommandPalette
          v-model:search-term="search"
          class="identity-bar-palette"
          :groups="groups"
          placeholder="Find a widget or component…"
          label="Widgets"
        >
          <template #empty>Nothing called “{{ search }}”.</template>
          <template #footer>
            <div class="identity-bar-foot">
              <BaseButton label="New widget or component" icon="i-lucide-plus" size="sm" color="neutral" variant="ghost" @click="create" />
              <span v-for="note in notes" :key="note" class="identity-bar-note">{{ note }}</span>
              <BaseDropdownMenu :items="more" :content="{ align: 'end' }">
                <BaseButton
                  class="identity-bar-more"
                  icon="i-lucide-ellipsis"
                  size="sm"
                  color="neutral"
                  variant="ghost"
                  :aria-label="`More for ${nameOf(editor.selected)}`"
                />
              </BaseDropdownMenu>
            </div>
          </template>
        </BaseCommandPalette>
      </template>
    </BasePopover>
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
.identity-bar-foot {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
.identity-bar-foot > :last-child {
  margin-inline-start: auto;
}
.identity-bar-note {
  font-size: 0.75rem;
  line-height: 1rem;
  color: var(--editor-text-muted);
}
</style>
