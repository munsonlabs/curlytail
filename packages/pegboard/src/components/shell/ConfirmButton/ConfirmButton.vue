<script setup lang="ts">
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import { useConfirmTwice } from '../../../composables/useConfirmTwice'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { ConfirmButtonProps } from './scripts/ConfirmButton.types'

const props = withDefaults(defineProps<ConfirmButtonProps>(), {
  color: 'error',
  wait: 4000,
})
const emit = defineEmits<{
  confirm: []
}>()
const labels = useLabels()
const { asking, ask } = useConfirmTwice(() => emit('confirm'), { wait: props.wait })
</script>

<template>
  <BaseButton
    :label="asking ? (question ?? fillLabel(labels.confirmButtonQuestion, { label })) : label"
    :icon="icon"
    :color="asking ? color : 'neutral'"
    :variant="asking ? 'soft' : 'ghost'"
    :aria-live="asking ? 'polite' : undefined"
    @click="ask"
  />
</template>
