<script setup lang="ts">
import { BaseButton, CanvasHint } from '@curlytail/pegboard'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
</script>

<template>
  <CanvasHint v-if="studio.pinned" class="variant-hint" tone="warning" icon="i-lucide-git-branch" label="Editing a variant:">
    <span
      ><strong>{{ studio.pinned }}</strong
      >. Changes go to its overrides.</span
    >
    <template #actions>
      <BaseButton label="Back to base" size="sm" color="warning" variant="soft" @click="studio.variant = 'base'" />
    </template>
  </CanvasHint>
</template>
