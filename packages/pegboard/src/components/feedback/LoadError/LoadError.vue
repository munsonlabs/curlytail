<script setup lang="ts">
import { computed } from 'vue'
import BaseEmpty from '../../base/BaseEmpty/BaseEmpty.vue'
import { useAction } from '../../../composables/useAction'
import { useLabels } from '../../../composables/useLabels'
import type { BaseAction } from '../../../types/base'
import type { LoadErrorProps } from './scripts/LoadError.types'

const props = withDefaults(defineProps<LoadErrorProps>(), {
  description: '',
  icon: 'i-lucide-server-off',
  actions: () => [],
})

const labels = useLabels()
const retrying = useAction(() => props.retry?.())
// Its failing is the caller's to show, in what it says next: not an error left unhandled.
const tryAgain = () => retrying.run().catch(() => {})
const buttons = computed<BaseAction[]>(() => [
  ...(props.retry
    ? [{ label: labels.value.tryAgain, icon: 'i-lucide-rotate-cw', color: 'neutral' as const, loading: retrying.running, onClick: tryAgain }]
    : []),
  ...props.actions,
])
</script>

<template>
  <BaseEmpty
    variant="none"
    :icon="icon"
    :title="title ?? labels.loadErrorTitle"
    :description="description || undefined"
    :actions="buttons"
    role="alert"
  />
</template>
