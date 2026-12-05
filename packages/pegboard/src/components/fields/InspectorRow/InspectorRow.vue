<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { scrub } from '../../../features/drag/scripts/scrub'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { canReset } from './scripts/inspectorRow'
import type { InspectorRowProps, ScrubChange } from './scripts/InspectorRow.types'

const props = withDefaults(defineProps<InspectorRowProps>(), {
  // Left out, it's worked out from `value` and `defaultValue`: not `false`, as a boolean otherwise is.
  changed: undefined,
})
const emit = defineEmits<{
  reset: []
  'scrub-start': []
  scrub: [steps: number, change: ScrubChange]
}>()
const labels = useLabels()

const id = useId()
const fieldName = computed(() => props.name ?? props.label)
const resettable = computed(() => !props.mixed && canReset(props))
const mixedText = computed(() => props.mixedLabel ?? labels.value.inspectorRowMixed)

const editingMixed = ref(false)
const showsMixed = computed(() => props.mixed && !editingMixed.value)
watch(
  () => props.mixed,
  () => (editingMixed.value = false),
)
const field = ref<HTMLElement | null>(null)

async function editMixed() {
  editingMixed.value = true
  await nextTick()
  field.value?.querySelector<HTMLElement>('input, textarea, select, button, [tabindex]:not([tabindex="-1"])')?.focus()
}

function leaveMixed(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !props.mixed || event.defaultPrevented) return
  editingMixed.value = false
  nextTick(() => document.getElementById(id)?.focus())
}

function startScrub(event: PointerEvent) {
  if (!props.scrubbable || showsMixed.value) return
  emit('scrub-start')
  scrub(event, (steps, change) => emit('scrub', steps, change))
}
</script>

<template>
  <div data-slot="root" :class="['inspector-row', ui?.root]" :data-top="top || undefined" :data-mixed="mixed || undefined">
    <label
      :for="id"
      data-slot="label"
      :class="['inspector-row-label', ui?.label]"
      :data-code="code || undefined"
      :data-scrubbable="scrubbable || undefined"
      :title="scrubbable ? fillLabel(labels.inspectorRowScrub, { label }) : label"
      @pointerdown="startScrub"
      >{{ label }}</label
    >
    <div ref="field" data-slot="field" :class="['inspector-row-field', ui?.field]" @keydown="leaveMixed">
      <button
        v-if="showsMixed"
        :id="id"
        type="button"
        data-slot="mixed"
        :class="['inspector-row-mixed', ui?.mixed]"
        :aria-label="`${fieldName}: ${mixedText}`"
        @click="editMixed"
      >
        {{ mixedText }}
      </button>
      <slot v-else :id="id" :mixed="mixed" />
      <slot name="actions" />
      <BaseTooltip v-if="resettable" :text="resetLabel ?? labels.inspectorRowReset">
        <BaseButton
          icon="i-lucide-rotate-ccw"
          size="xs"
          color="warning"
          variant="ghost"
          :aria-label="fillLabel(labels.inspectorRowResetField, { field: fieldName })"
          @click="emit('reset')"
        />
      </BaseTooltip>
    </div>
  </div>
</template>

<style scoped src="./styles/InspectorRow.css"></style>
