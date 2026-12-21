<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useConfirmTwice } from '../../../composables/useConfirmTwice'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { ConfirmButtonProps } from './scripts/ConfirmButton.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ConfirmButtonProps>(), {
  color: 'error',
  wait: 4000,
})
const emit = defineEmits<{
  confirm: []
}>()
const labels = useLabels()
const { asking, ask } = useConfirmTwice(() => emit('confirm'), { wait: props.wait })
const said = computed(() => (asking.value ? (props.question ?? fillLabel(labels.value.confirmButtonQuestion, { label: props.label })) : props.label))
// An icon alone says what it does in a tooltip: the label, then the question, unless told otherwise.
const tip = computed(() => (asking.value ? props.askingTooltip : props.tooltip) ?? (props.iconOnly ? said.value : undefined))
</script>

<template>
  <BaseTooltip :text="tip" :disabled="!tip">
    <BaseButton
      v-bind="$attrs"
      :label="iconOnly ? undefined : said"
      :aria-label="iconOnly ? said : undefined"
      :icon="icon"
      :square="iconOnly"
      :color="asking ? color : 'neutral'"
      :variant="asking ? 'soft' : 'ghost'"
      :aria-live="asking ? 'polite' : undefined"
      @click="ask"
    />
  </BaseTooltip>
</template>
