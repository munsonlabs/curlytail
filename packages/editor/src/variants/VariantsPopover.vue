<script setup lang="ts">
import { computed } from 'vue'
import { BarPopover, BaseButton, BaseCaption } from '@curlytail/pegboard'
import { useStudio } from '../state/createStudio'
import { hasRule } from './variantEdits'

const studio = useStudio()
const choices = computed(() => [
  { value: 'auto', label: 'Automatic', note: 'As an app picks it: the first whose rules hold, in each group' },
  { value: 'follow', label: 'Follow', note: 'Edits go to whichever the rules draw at the width' },
  { value: 'base', label: 'Base', note: 'No variant' },
  ...(studio.selected?.variants ?? []).map((variant) => ({
    value: variant.id,
    label: variant.id,
    note: hasRule(variant) ? 'Pinned: edits go to it' : 'Only when pinned',
  })),
])
const current = computed(() => choices.value.find((choice) => choice.value === studio.variant) ?? choices.value[0]!)
</script>

<template>
  <BarPopover
    icon="i-lucide-git-branch"
    label="Variant"
    :tip="`Variant: ${current.label}`"
    :active="!!studio.pinned || studio.following"
    width="18rem"
    :ui="{ button: 'variants-popover-button' }"
  >
    <div class="variants-popover">
      <BaseCaption text="The variant the canvas draws" />
      <BaseButton
        v-for="choice in choices"
        :key="choice.value"
        :label="choice.label"
        size="sm"
        color="neutral"
        :variant="studio.variant === choice.value ? 'soft' : 'ghost'"
        :trailing-icon="studio.variant === choice.value ? 'i-lucide-check' : undefined"
        :title="choice.note"
        :aria-pressed="studio.variant === choice.value"
        @click="studio.variant = choice.value"
      />
      <BaseButton
        label="Edit the variants"
        icon="i-lucide-settings-2"
        size="sm"
        color="neutral"
        variant="link"
        @click="studio.showPanel('variants')"
      />
    </div>
  </BarPopover>
</template>

<style scoped>
.variants-popover {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>
