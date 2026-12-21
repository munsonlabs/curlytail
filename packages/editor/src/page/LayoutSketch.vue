<script setup lang="ts">
import { computed } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { allSlots, atBreakpoint } from '@curlytail/core/editing'

const props = defineProps<{ layout: LayoutDefinition }>()

const columns = computed(() => props.layout.columns ?? 12)
const boxes = computed(() =>
  allSlots(props.layout).map((slot) => ({
    id: slot.id,
    hidden: !!slot.hidden,
    span: Math.min(columns.value, atBreakpoint(slot.span, 'lg', columns.value) ?? columns.value),
    rows: atBreakpoint(slot.rows, 'lg', 1) ?? 1,
  })),
)
</script>

<template>
  <div class="layout-sketch" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }" inert>
    <span
      v-for="box in boxes"
      :key="box.id"
      class="layout-sketch-box"
      :data-hidden="box.hidden || undefined"
      :style="{ gridColumn: `span ${box.span}`, gridRow: `span ${box.rows}` }"
      >{{ box.id }}</span
    >
  </div>
</template>

<style scoped>
.layout-sketch {
  display: grid;
  width: 72%;
  grid-auto-rows: 1.75rem;
  gap: 0.25rem;
  padding: 0.5rem;
  border-radius: 0.625rem;
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow-drop);
}

.layout-sketch-box {
  overflow: hidden;
  padding: 0.25rem 0.375rem;
  border-radius: 0.3125rem;
  background: color-mix(in oklab, var(--editor-primary) 10%, transparent);
  font-family: var(--editor-font-mono);
  font-size: 0.5625rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-primary);
}

.layout-sketch-box[data-hidden] {
  background: none;
  box-shadow: inset 0 0 0 1px var(--editor-border-strong);
  color: var(--editor-text-dimmed);
}
</style>
