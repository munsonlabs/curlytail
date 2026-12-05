<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseInput, EditorSheet } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const asking = ref(false)
const beside = ref(false)
const said = ref('Nothing yet.')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Kinds">
      <SpecimenItem label="Modal: the page waits">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-panel-bottom" label="In front" @click="asking = true" />
      </SpecimenItem>
      <SpecimenItem label="Not modal: the page still works">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-panel-bottom-open" label="Beside the page" @click="beside = !beside" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="What it did">
      <p class="sheet-demo-said" aria-live="polite">{{ said }}</p>
    </SpecimenRow>
  </SpecimenSheet>

  <EditorSheet v-model:open="asking" title="Share the page" description="Anyone with the link can see it.">
    <template #body>
      <BaseInput model-value="https://example.com/pages/home" aria-label="Link" readonly class="sheet-demo-link" />
    </template>
    <template #footer>
      <BaseButton label="Done" color="neutral" @click="((asking = false), (said = 'Shared.'))" />
    </template>
  </EditorSheet>

  <EditorSheet v-model:open="beside" title="Layers" :modal="false" expands>
    <template #actions>
      <BaseButton icon="i-lucide-plus" color="neutral" variant="ghost" aria-label="Add" />
    </template>
    <template #body>
      <p>The page behind is still usable: press the buttons above while this is up. Drag the handle up to make it taller.</p>
    </template>
  </EditorSheet>
</template>

<style scoped>
.sheet-demo-said {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
.sheet-demo-link {
  width: 100%;
}
</style>
