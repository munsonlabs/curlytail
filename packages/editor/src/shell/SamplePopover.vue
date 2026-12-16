<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BarPopover, BaseButton, BaseCaption } from '@curlytail/pegboard'
import { describeSample } from '../canvas/describeSample'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
// Opening it picks nothing, so the canvas shows what a sample changes.
const open = ref(false)
watch(open, (opened) => opened && studio.selectNode(undefined))
const tip = computed(() => (studio.previews.length ? `Sample: ${describeSample(studio.sample, studio.samples.indexOf(studio.sample))}` : 'Sample'))
</script>

<template>
  <BarPopover v-model:open="open" icon="i-lucide-database" label="Sample" :tip="tip" width="20rem" :ui="{ button: 'sample-popover-button' }">
    <div class="sample-popover">
      <BaseCaption text="Draw it with" />
      <BaseCaption v-if="!studio.previews.length" icon="i-lucide-square-dashed" text="No sample matches this widget." />
      <BaseButton
        v-for="data in studio.previews"
        :key="studio.samples.indexOf(data)"
        class="sample-popover-sample"
        :label="describeSample(data, studio.samples.indexOf(data))"
        size="sm"
        color="neutral"
        :variant="data === studio.sample ? 'soft' : 'ghost'"
        :trailing-icon="data === studio.sample ? 'i-lucide-check' : undefined"
        :aria-pressed="data === studio.sample"
        @click="studio.focusSample(data)"
      />
    </div>
  </BarPopover>
</template>

<style scoped>
.sample-popover {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  max-height: 60vh;
  overflow-y: auto;
}
</style>
