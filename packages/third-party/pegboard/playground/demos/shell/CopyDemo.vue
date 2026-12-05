<script setup lang="ts">
import { BaseButton, CopyButton, download, useCopy } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const JSON_TEXT = JSON.stringify({ id: 'card', root: { type: 'Stack' } }, null, 2)
const copy = useCopy()
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="What’s copied">
      <pre class="copy-demo-text">{{ JSON_TEXT }}</pre>
    </SpecimenRow>
    <SpecimenRow label="CopyButton, said in place">
      <SpecimenItem label="With its label"><CopyButton :text="JSON_TEXT" variant="outline" /></SpecimenItem>
      <SpecimenItem label="Icon only"><CopyButton :text="() => 'card'" label="Copy the id" icon-only /></SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Functions, on any button">
      <SpecimenItem label="useCopy, with a toast">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-copy" label="Copy" @click="copy(JSON_TEXT)" />
      </SpecimenItem>
      <SpecimenItem label="download">
        <BaseButton color="neutral" icon="i-lucide-download" label="Download card.json" @click="download('card.json', JSON_TEXT)" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.copy-demo-text {
  padding: 0.75rem 1rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-size: 0.8125rem;
}
</style>
