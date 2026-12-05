<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import { useCopied } from './scripts/useCopied'
import { useLabels } from '../../../composables/useLabels'
import { useNotify } from '../../../composables/useNotify'
import type { CopyButtonProps } from './scripts/CopyButton.types'

const props = withDefaults(defineProps<CopyButtonProps>(), {
  icon: 'i-lucide-copy',
  wait: 2000,
})
const emit = defineEmits<{
  copied: [text: string]
}>()
const notify = useNotify()
const labels = useLabels()
const { copied, copy } = useCopied({ wait: props.wait, failed: (error) => notify.failing(labels.value.copyFailed)(error) })
const said = computed(() => (copied.value ? (props.copiedLabel ?? labels.value.copied) : (props.label ?? labels.value.copy)))

async function click() {
  try {
    const text = typeof props.text === 'function' ? await props.text() : props.text
    if (await copy(text)) emit('copied', text)
  } catch (error) {
    notify.failing(labels.value.copyFailed)(error)
  }
}
</script>

<template>
  <BaseButton
    :label="iconOnly ? undefined : said"
    :icon="copied ? 'i-lucide-check' : icon"
    :aria-label="iconOnly ? said : undefined"
    :square="iconOnly"
    color="neutral"
    variant="ghost"
    aria-live="polite"
    @click="click"
  />
</template>
