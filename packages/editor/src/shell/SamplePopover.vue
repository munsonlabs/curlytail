<script setup lang="ts">
import { computed } from 'vue'
import { matchDefinition } from '@curlytail/core/editing'
import { BarPopover, BaseButton, BaseCaption, InspectorRow } from '@curlytail/pegboard'
import { describeSample } from '../canvas/describeSample'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
const focus = (data: unknown) => studio.frames.find((frame) => frame.data === data)?.focus()
const drawnBy = computed(() =>
  studio.samples.map((data, at) => ({ data, label: describeSample(data, at), widget: matchDefinition(data, studio.widgets) })),
)
const tip = computed(() => (studio.previews.length ? `Sample: ${describeSample(studio.sample, studio.samples.indexOf(studio.sample))}` : 'Sample'))
</script>

<template>
  <BarPopover icon="i-lucide-database" label="Sample" :tip="tip" width="22rem" :ui="{ button: 'sample-popover-button' }">
    <div class="sample-popover">
      <BaseCaption text="The sample it’s drawn on, of those it takes" />
      <BaseCaption v-if="!studio.previews.length" icon="i-lucide-square-dashed" text="No sample matches this widget." />
      <BaseButton
        v-for="data in studio.previews"
        :key="studio.samples.indexOf(data)"
        :label="describeSample(data, studio.samples.indexOf(data))"
        size="sm"
        color="neutral"
        :variant="data === studio.sample ? 'soft' : 'ghost'"
        :trailing-icon="data === studio.sample ? 'i-lucide-check' : undefined"
        @click="focus(data)"
      />
      <BaseCaption text="Which widget draws each" />
      <InspectorRow v-for="(row, at) in drawnBy" :key="at" :label="row.label">
        <BaseButton
          v-if="row.widget"
          :label="row.widget.name ?? row.widget.id"
          size="xs"
          color="neutral"
          variant="soft"
          @click="studio.select(row.widget.id)"
        />
        <BaseCaption v-else text="nothing" />
      </InspectorRow>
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
