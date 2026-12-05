<script setup lang="ts">
import type { Reference } from '../../lib/api'
import CodeExample from '../CodeExample/CodeExample.vue'
import ProseText from '../ProseText/ProseText.vue'
import ReferenceTable from './ReferenceTable.vue'
import type { ReferenceGroup } from './scripts/referenceGroups'

defineProps<{ part: Reference; groups: ReferenceGroup[]; filtering?: boolean }>()
// Its first sentence: a summary, above its groups, not the whole story.
const summary = (text: string) => text.split(/(?<=\.)\s+(?=[A-Z])/)[0]
const headingId = (part: Reference, group: ReferenceGroup) => `reference-${part.name}-${group.id}`
</script>

<template>
  <section class="reference-part" :aria-label="part.name">
    <header class="reference-part-head">
      <h3 class="reference-part-name">{{ part.kind === 'component' ? `<${part.name}>` : part.name }}</h3>
      <p v-if="part.text" class="reference-part-text"><ProseText :text="summary(part.text)" /></p>
      <CodeExample v-if="part.kind === 'function'" :code="part.signature" lang="ts" inline />
    </header>
    <template v-for="group in groups" :key="group.id">
      <details v-if="group.folded" class="reference-part-fold" :open="filtering || undefined">
        <summary class="reference-part-summary">
          {{ group.rows.length }} {{ group.rows.length === 1 ? group.label.replace(/s$/, '') : group.label }}
        </summary>
        <ReferenceTable :rows="group.rows" :label="group.label" />
      </details>
      <div v-else class="reference-part-group">
        <h4 :id="headingId(part, group)" class="reference-part-label">
          {{ group.label }} <span class="reference-part-count">{{ group.rows.length }}</span>
        </h4>
        <ReferenceTable :rows="group.rows" :labelled-by="headingId(part, group)" />
      </div>
    </template>
  </section>
</template>

<style scoped src="./styles/ReferencePart.css"></style>
