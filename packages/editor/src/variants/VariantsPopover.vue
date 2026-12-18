<script setup lang="ts">
import { computed } from 'vue'
import { BarPopover, BaseButton, BaseCaption } from '@curlytail/pegboard'
import { useStudioState } from '../state/createStudio'
import { hasRule, hiddenIn, unhide } from './variantEdits'
import VariantsPanel from './VariantsPanel.vue'

const studio = useStudioState()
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
const hidden = computed(() => hiddenIn(studio.selected?.variants?.find((variant) => variant.id === studio.pinned)))
const show = (nodeId: string) => {
  const pinned = studio.pinned
  if (pinned) studio.apply((draft) => unhide(draft, pinned, nodeId))
}
</script>

<template>
  <BarPopover
    v-model:open="studio.open.variants"
    icon="i-lucide-git-branch"
    label="Variant"
    :tip="`Variant: ${current.label}`"
    :active="!!studio.pinned || studio.following"
    width="24rem"
    :ui="{ button: 'variants-popover-button', content: 'variants-popover-content' }"
  >
    <div class="variants-popover">
      <div class="variants-popover-choices" role="group" aria-label="The variant the canvas draws">
        <BaseButton
          v-for="choice in choices"
          :key="choice.value"
          :label="choice.label"
          size="sm"
          color="neutral"
          :variant="studio.variant === choice.value ? 'soft' : 'ghost'"
          :title="choice.note"
          :aria-pressed="studio.variant === choice.value"
          @click="studio.variant = choice.value"
        />
      </div>
      <div v-if="hidden.length" class="variants-popover-hidden">
        <BaseCaption :text="`Hidden in ${studio.pinned}`" />
        <div class="variants-popover-hidden-list">
          <BaseButton
            v-for="nodeId in hidden"
            :key="nodeId"
            :label="`#${nodeId}`"
            icon="i-lucide-eye"
            size="xs"
            color="neutral"
            variant="outline"
            :title="`Show #${nodeId} again`"
            @click="show(nodeId)"
          />
        </div>
      </div>
      <VariantsPanel class="variants-popover-panel" />
    </div>
  </BarPopover>
</template>

<style scoped>
.variants-popover {
  display: flex;
  flex-direction: column;
  max-height: 70vh;
  overflow-y: auto;
}

.variants-popover-choices,
.variants-popover-hidden-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.variants-popover-choices,
.variants-popover-hidden {
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--editor-border);
}

.variants-popover-hidden {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-top: 0.5rem;
}

.variants-popover-panel {
  padding-inline: 0;
}
</style>
