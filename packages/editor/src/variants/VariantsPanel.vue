<script setup lang="ts">
import { computed } from 'vue'
import type { Scheme, Size, Test, Variant } from '@curlytail/core'
import { SIZES, valuesInScope } from '@curlytail/core/editing'
import {
  BaseBadge,
  BaseButton,
  BaseCaption,
  BaseCheckbox,
  BaseEmpty,
  BaseInput,
  EditorSection,
  EditorSegmented,
  InspectorRow,
  NumberField,
  SuggestInput,
} from '@curlytail/pegboard'
import IfField from '../match/IfField.vue'
import { useEditor } from '../state/createEditor'
import { addVariant, groupsOf, hasRule, moveVariant, removeVariant, renameVariant, setGroup, setRule } from './variantEdits'

const studio = useStudio()
const variants = computed(() => studio.selected?.variants ?? [])
const inScope = computed(() => (studio.selected ? valuesInScope(studio.kit, studio.selected, studio.selected.root.id) : []))
function range({ min, max }: { min: number; max: number | null }) {
  if (max === null) return `${min}px and wider`
  if (min === 0) return `under ${max + 1}px`
  return `${min} to ${max}px`
}

function add() {
  let added = ''
  editor.apply((draft) => (added = addVariant(draft)))
  editor.variant = added
}
const rule = (id: string, part: Parameters<typeof setRule>[2]) => editor.apply((draft) => setRule(draft, id, part))
function toggleSize(variant: Variant, size: Size, on: boolean) {
  const sizes = variant.when?.size ?? []
  rule(variant.id, { size: on ? [...sizes, size] : sizes.filter((each) => each !== size) })
}
const widthOf = (value: string | number) => (value === '' ? undefined : Number(value))
const groups = computed(() => groupsOf(variants.value))
const SCHEME_CHOICES = [
  { value: 'any', label: 'Either' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]
const schemeOf = (picked: string) => (picked === 'light' || picked === 'dark' ? (picked as Scheme) : undefined)
function rename(variant: Variant, next: string) {
  editor.apply((draft) => renameVariant(draft, variant.id, next.trim()))
  if (editor.variant === variant.id) editor.variant = next.trim()
}
const remove = (id: string) => {
  if (editor.variant === id) editor.variant = 'auto'
  editor.apply((draft) => removeVariant(draft, id))
}
</script>

<template>
  <section class="variants-panel">
    <BaseEmpty
      v-if="!variants.length"
      icon="i-lucide-git-branch"
      description="No variants: the widget draws one way everywhere."
      variant="none"
      size="sm"
    />
    <EditorSection v-for="(variant, at) in variants" :key="variant.id" :label="variant.id" class="variants-panel-variant" :data-variant="variant.id">
      <template #actions>
        <BaseBadge v-if="variant.group" :label="variant.group" color="neutral" variant="outline" size="sm" />
        <BaseBadge v-if="!hasRule(variant)" label="Only when pinned" color="neutral" variant="soft" size="sm" />
        <BaseButton
          :label="editor.pinned === variant.id ? 'Editing' : 'Edit'"
          size="xs"
          :color="editor.pinned === variant.id ? 'warning' : 'neutral'"
          variant="soft"
          @click="editor.variant = variant.id"
        />
        <BaseButton
          icon="i-lucide-arrow-up"
          size="xs"
          color="neutral"
          variant="ghost"
          aria-label="Try it earlier"
          :disabled="at === 0"
          @click="editor.apply((draft) => moveVariant(draft, variant.id, -1))"
        />
        <BaseButton
          icon="i-lucide-arrow-down"
          size="xs"
          color="neutral"
          variant="ghost"
          aria-label="Try it later"
          :disabled="at === variants.length - 1"
          @click="editor.apply((draft) => moveVariant(draft, variant.id, 1))"
        />
        <BaseButton icon="i-lucide-trash-2" size="xs" color="neutral" variant="ghost" aria-label="Remove the variant" @click="remove(variant.id)" />
      </template>
      <div class="variants-panel-rules">
        <InspectorRow label="Name">
          <template #default="{ id }">
            <BaseInput
              :id="id"
              size="xs"
              variant="soft"
              :model-value="variant.id"
              @change="rename(variant, ($event.target as HTMLInputElement).value)"
            />
          </template>
        </InspectorRow>
        <InspectorRow label="Group">
          <SuggestInput
            :model-value="variant.group ?? ''"
            :items="groups"
            placeholder="Its own"
            aria-label="Group"
            size="xs"
            variant="soft"
            @change="editor.apply((draft) => setGroup(draft, variant.id, $event.trim()))"
          />
        </InspectorRow>
        <InspectorRow label="Its size" top>
          <div class="variants-panel-sizes">
            <BaseCheckbox
              v-for="size in SIZES"
              :key="size.size"
              :label="size.size"
              :description="range(size)"
              size="sm"
              :model-value="variant.when?.size?.includes(size.size) ?? false"
              @update:model-value="toggleSize(variant, size.size, $event === true)"
            />
          </div>
        </InspectorRow>
        <InspectorRow label="Width">
          <div class="variants-panel-widths">
            <NumberField
              label="Min"
              :model-value="variant.when?.minWidth ?? ''"
              @update:model-value="rule(variant.id, { minWidth: widthOf($event) })"
            />
            <NumberField
              label="Max"
              :model-value="variant.when?.maxWidth ?? ''"
              @update:model-value="rule(variant.id, { maxWidth: widthOf($event) })"
            />
          </div>
        </InspectorRow>
        <InspectorRow label="Scheme">
          <EditorSegmented
            :model-value="variant.when?.scheme ?? 'any'"
            :items="SCHEME_CHOICES"
            label="Scheme"
            fill
            @update:model-value="rule(variant.id, { scheme: schemeOf($event) })"
          />
        </InspectorRow>
        <InspectorRow label="The data" top>
          <IfField :model-value="variant.when?.if" :values="inScope" @update:model-value="rule(variant.id, { if: $event as Test | undefined })" />
        </InspectorRow>
      </div>
    </EditorSection>
    <BaseButton class="variants-panel-add" label="Add a variant" icon="i-lucide-plus" size="xs" color="neutral" variant="soft" @click="add" />
    <BaseCaption
      text="Tried in order: the first whose rules all hold draws, one from each group, those in none a group of their own. One with no rules draws only while it’s pinned."
    />
  </section>
</template>

<style scoped>
.variants-panel {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
}

.variants-panel-rules,
.variants-panel-sizes {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.variants-panel-widths {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.25rem;
}

.variants-panel-add {
  align-self: flex-start;
}
</style>
