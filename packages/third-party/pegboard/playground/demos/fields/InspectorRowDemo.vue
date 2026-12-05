<script setup lang="ts">
import { ref } from 'vue'
import { BaseInput, BaseSelect, EditorSection, EditorSurface, InspectorRow } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const gap = ref(8)
const opacity = ref(1)
const align = ref('start')
// Two cards selected, with different corners till one value is set for both.
const radii = ref([4, 12])
let scrubFrom = 0
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Drag a label to scrub it; reset what’s changed; set both corners at once">
      <EditorSurface class="inspector-row-demo">
        <EditorSection label="Layout">
          <InspectorRow
            label="Gap"
            scrubbable
            :value="gap"
            :default-value="8"
            @scrub-start="scrubFrom = gap"
            @scrub="(steps) => (gap = Math.max(0, scrubFrom + steps))"
            @reset="gap = 8"
          >
            <template #default="{ id }">
              <BaseInput :id="id" v-model.number="gap" type="number" size="xs" variant="soft" />
            </template>
          </InspectorRow>
          <InspectorRow label="Align" :value="align" :default-value="'start'" @reset="align = 'start'">
            <template #default="{ id }">
              <BaseSelect :id="id" v-model="align" :items="['start', 'center', 'end']" size="xs" variant="soft" class="inspector-row-demo-select" />
            </template>
          </InspectorRow>
        </EditorSection>
        <EditorSection label="Style">
          <InspectorRow label="opacity" code :value="opacity" :default-value="1" reset-label="Reset to 1" @reset="opacity = 1">
            <template #default="{ id }">
              <BaseInput :id="id" v-model.number="opacity" type="number" :min="0" :max="1" :step="0.05" size="xs" variant="soft" />
            </template>
          </InspectorRow>
          <InspectorRow label="Corners" name="Corner radius" :mixed="radii[0] !== radii[1]">
            <template #default="{ id, mixed }">
              <BaseInput
                :id="id"
                :model-value="mixed ? '' : radii[0]"
                :placeholder="mixed ? 'Mixed' : ''"
                type="number"
                size="xs"
                variant="soft"
                @change="radii = [Number($event.target.value), Number($event.target.value)]"
              />
            </template>
          </InspectorRow>
        </EditorSection>
      </EditorSurface>
    </SpecimenRow>
  </SpecimenSheet>
  <p>gap: {{ gap }}, align: {{ align }}, opacity: {{ opacity }}, corners: {{ radii.join(' and ') }}</p>
</template>

<style scoped>
.inspector-row-demo {
  width: min(17rem, 100%);
  font-size: 0.75rem;
}
.inspector-row-demo-select {
  width: 100%;
}
.inspector-row-demo :deep(.editor-section-body) {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
</style>
