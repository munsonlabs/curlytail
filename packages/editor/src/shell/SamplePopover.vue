<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BarPopover, BaseButton, BaseCaption } from '@curlytail/pegboard'
import { describeSample } from '../canvas/describeSample'
import { useEditor } from '../state/createEditor'

const editor = useEditor()
// Opening it picks nothing, so the canvas shows what a sample changes.
const open = ref(false)
watch(open, (opened) => opened && editor.selectNode(undefined))
const tip = computed(() => (editor.previews.length ? `Sample: ${describeSample(editor.sample, editor.samples.indexOf(editor.sample))}` : 'Sample'))
</script>

<template>
  <BarPopover v-model:open="open" icon="i-lucide-database" label="Sample" :tip="tip" width="20rem" :ui="{ button: 'sample-popover-button' }">
    <div class="sample-popover">
      <BaseCaption text="Draw it with" />
      <BaseCaption v-if="!editor.previews.length" icon="i-lucide-square-dashed" text="No sample matches this widget." />
      <BaseButton
        v-for="data in editor.previews"
        :key="editor.samples.indexOf(data)"
        class="sample-popover-sample"
        :label="describeSample(data, editor.samples.indexOf(data))"
        size="sm"
        color="neutral"
        :variant="data === editor.sample ? 'soft' : 'ghost'"
        :trailing-icon="data === editor.sample ? 'i-lucide-check' : undefined"
        :aria-pressed="data === editor.sample"
        @click="editor.focusSample(data)"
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
