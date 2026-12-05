<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseBadge, EditorSegmented, VersionHistory, type SavedVersion } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

type Version = SavedVersion & { id: number; text: string; live?: boolean }

const minutesAgo = (minutes: number) => Date.now() - minutes * 60_000
const headline = ref('Rail strike called off after talks')
const versions = ref<Version[]>([
  { id: 3, at: minutesAgo(12), updatedAt: minutesAgo(8), text: headline.value },
  { id: 2, at: minutesAgo(95), label: 'Version 2', author: 'Ada', detail: 'Release 4', live: true, text: 'Rail strike called off' },
  { id: 1, at: minutesAgo(400), label: 'Version 1', author: 'Grace', detail: 'Release 1', text: 'Rail strike goes ahead' },
])
const picked = ref<number>()
const variant = ref<'card' | 'plain'>('card')
const VARIANTS = [
  { value: 'card', label: 'Card' },
  { value: 'plain', label: 'Plain' },
]
const current = computed(() => versions.value[0].id)

// Restoring keeps what it replaced, as a newer version, so it can be restored in turn.
function restore(version: Version) {
  headline.value = version.text
  versions.value = [
    { id: versions.value.length + 1, at: Date.now(), detail: `restored from version ${version.id}`, text: version.text },
    ...versions.value,
  ]
  picked.value = undefined
}
</script>

<template>
  <SpecimenSheet class="version-history-demo">
    <SpecimenRow label="Variant">
      <EditorSegmented v-model="variant" :items="VARIANTS" label="Variant" />
    </SpecimenRow>
    <SpecimenRow label="The headline now">
      <p class="version-history-demo-now">“{{ headline }}”</p>
    </SpecimenRow>
    <VersionHistory
      v-model:picked="picked"
      :versions="versions"
      :current="current"
      :variant="variant"
      :restore-disabled="versions.find((each) => each.id === picked)?.text === headline"
      empty-description="Each few minutes of editing is kept here as it’s saved."
      @restore="restore"
    >
      <template #badge="{ version }">
        <BaseBadge v-if="version.live" label="Live" color="neutral" variant="subtle" size="sm" />
      </template>
      <template #picked="{ version }">
        {{ version.text === headline ? 'The same as now.' : `The headline was “${version.text}”.` }}
      </template>
    </VersionHistory>
  </SpecimenSheet>
</template>

<style scoped>
.version-history-demo {
  width: min(44rem, 100%);
  justify-items: stretch;
  gap: 1.25rem;
}
.version-history-demo-now {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
