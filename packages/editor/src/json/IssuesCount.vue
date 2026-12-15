<script setup lang="ts">
import { computed } from 'vue'
import { BaseBadge } from '@curlytail/pegboard'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
const hasErrors = computed(() => studio.issues.some((issue) => issue.severity !== 'warning'))
</script>

<template>
  <BaseBadge
    v-if="studio.issues.length"
    class="issues-count"
    :label="String(studio.issues.length)"
    size="sm"
    variant="soft"
    :color="hasErrors ? 'error' : 'warning'"
  />
</template>
