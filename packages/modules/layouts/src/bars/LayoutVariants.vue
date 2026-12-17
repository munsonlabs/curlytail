<script setup lang="ts">
import { computed } from 'vue'
import { contextValues } from '@curlytail/core/editing'
import { IfField } from '@curlytail/editor'
import { BaseButton, BaseCaption, BaseInput, BasePopover, EditorChoice, EditorSection } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { addVariant, patchVariant, removeVariant } from '../model/variants'

const editor = useLayoutEditor()
const labelOf = (id: string) => (id === 'base' ? 'Base' : (editor.layout.variants?.find((each) => each.id === id)?.label ?? id))
const choices = computed(() => [
  { value: 'auto', label: 'Automatic', icon: 'i-lucide-wand-sparkles', tip: 'As this reader’s context picks' },
  { value: 'base', label: 'Base', icon: 'i-lucide-square' },
  ...(editor.layout.variants ?? []).map((each) => ({ value: each.id, label: each.label ?? each.id, icon: 'i-lucide-git-branch' })),
])
const pinned = computed({ get: () => editor.pinned, set: (value: string | number) => (editor.pinned = String(value)) })
const values = computed(() => contextValues(editor.props.kit))
const open = computed({ get: () => editor.variantsOpen, set: (value) => (editor.variantsOpen = value) })

function add() {
  const { layout, id } = addVariant(editor.layout)
  editor.apply(layout)
  editor.pinned = id
}
function remove(id: string) {
  editor.apply(removeVariant(editor.layout, id))
  if (editor.pinned === id) editor.pinned = 'auto'
}
const rename = (id: string, event: Event) =>
  editor.apply(patchVariant(editor.layout, id, { label: (event.target as HTMLInputElement).value.trim() || id }))
</script>

<template>
  <BasePopover v-model:open="open" :content="{ side: 'top', align: 'center', sideOffset: 8, collisionPadding: 12 }">
    <BaseButton
      :label="editor.pinned === 'auto' ? `Automatic: ${labelOf(editor.drawnWith)}` : labelOf(editor.pinned)"
      icon="i-lucide-git-branch"
      trailing-icon="i-lucide-chevron-down"
      :color="editor.editing ? 'warning' : 'neutral'"
      :variant="editor.editing ? 'soft' : 'ghost'"
      aria-label="Variants"
    />
    <template #content>
      <div class="layout-variants">
        <EditorChoice
          v-model="pinned"
          :items="choices"
          label="Which variant draws"
          as="menu"
          :text="editor.pinned === 'auto' ? 'Automatic' : labelOf(editor.pinned)"
        />
        <BaseCaption
          text="A variant changes the layout for some readers: the first whose rule holds, read from the app's context. Pin one to edit it."
        />
        <EditorSection
          v-for="variant in editor.layout.variants ?? []"
          :key="variant.id"
          :label="variant.label ?? variant.id"
          :changed="variant.id === editor.editing ? 'editing' : undefined"
        >
          <template #actions>
            <BaseButton
              :label="variant.id === editor.editing ? 'Editing' : 'Edit'"
              size="xs"
              :color="variant.id === editor.editing ? 'warning' : 'neutral'"
              :variant="variant.id === editor.editing ? 'soft' : 'ghost'"
              @click="editor.pinned = variant.id"
            />
            <BaseButton
              icon="i-lucide-trash-2"
              size="xs"
              color="error"
              variant="ghost"
              :aria-label="`Delete ${variant.label ?? variant.id}`"
              @click="remove(variant.id)"
            />
          </template>
          <BaseInput :model-value="variant.label ?? variant.id" size="xs" aria-label="Its name" @change="rename(variant.id, $event)" />
          <BaseCaption text="Used when…" />
          <IfField
            :model-value="variant.when?.if"
            :values="values"
            @update:model-value="editor.apply(patchVariant(editor.layout, variant.id, { when: $event ? { if: $event } : undefined }))"
          />
        </EditorSection>
        <BaseButton label="Add a variant" icon="i-lucide-plus" size="sm" color="neutral" variant="outline" block @click="add" />
      </div>
    </template>
  </BasePopover>
</template>

<style scoped>
.layout-variants {
  display: flex;
  width: min(24rem, calc(100vw - 2rem));
  max-height: 60vh;
  flex-direction: column;
  gap: 0.5rem;
  overflow-y: auto;
  padding: 0.75rem;
}
</style>
