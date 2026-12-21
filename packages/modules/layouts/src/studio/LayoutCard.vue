<script setup lang="ts">
import { computed } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { allSlots, atBreakpoint } from '@curlytail/core/editing'
import { BaseBadge, BaseButton, BaseDropdownMenu, PreviewCard, useConfirmItem } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { usedWhen } from './layouts'

const props = withDefaults(
  defineProps<{
    layout: LayoutDefinition
    to: { name: string; params?: Record<string, string> }
    number: number
    total: number
    editable?: boolean
    shadowedBy?: Pick<LayoutDefinition, 'id' | 'name'>
    changed?: boolean
    // Why the person can't change the layouts: what would is off, and the menu says so.
    cantChange?: string
  }>(),
  { editable: true, shadowedBy: undefined, changed: false, cantChange: undefined },
)
const emit = defineEmits<{ move: [by: number]; remove: []; discard: [] }>()

const columns = computed(() => props.layout.columns ?? 12)
const boxes = computed(() =>
  allSlots(props.layout).map((slot) => ({
    id: slot.id,
    hidden: !!slot.hidden,
    span: Math.min(columns.value, atBreakpoint(slot.span, 'lg', columns.value) ?? columns.value),
    rows: atBreakpoint(slot.rows, 'lg', 1) ?? 1,
  })),
)
const variants = computed(() => props.layout.variants?.length ?? 0)
const deleting = useConfirmItem({ label: 'Delete', question: 'Delete it?', icon: 'i-lucide-trash-2', color: 'error' }, () => emit('remove'))
const discarding = useConfirmItem({ label: 'Discard changes', question: 'Discard its changes?', icon: 'i-lucide-undo-dot' }, () => emit('discard'))
const off = computed(() => !!props.cantChange)
const menu = computed((): BaseMenuItem[][] => [
  [
    { label: 'Open', icon: 'i-lucide-pencil-ruler', to: props.to, disabled: off.value },
    ...(props.total > 1
      ? [
          { label: 'Try it earlier', icon: 'i-lucide-arrow-left', disabled: off.value || props.number === 1, onSelect: () => emit('move', -1) },
          {
            label: 'Try it later',
            icon: 'i-lucide-arrow-right',
            disabled: off.value || props.number === props.total,
            onSelect: () => emit('move', 1),
          },
        ]
      : []),
  ],
  [...(props.changed ? [discarding.item.value] : []), deleting.item.value].map((item) => ({ ...item, disabled: off.value || item.disabled })),
  ...(props.cantChange ? [[{ type: 'label' as const, label: props.cantChange }]] : []),
])
const when = computed(() =>
  props.shadowedBy
    ? `Never used: “${props.shadowedBy.name ?? props.shadowedBy.id}” is before it and takes every page it would`
    : usedWhen(props.layout),
)
</script>

<template>
  <PreviewCard :title="layout.name ?? layout.id" :to="cantChange ? undefined : to" class="layout-card">
    <template #description>
      <span class="layout-card-when" :data-never="shadowedBy ? '' : undefined" :title="when">{{ when }}</span>
    </template>
    <template #stage>
      <div class="layout-card-stage">
        <div class="layout-card-page" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }" inert>
          <span
            v-for="box in boxes"
            :key="box.id"
            class="layout-card-box"
            :data-hidden="box.hidden || undefined"
            :style="{ gridColumn: `span ${box.span}`, gridRow: `span ${box.rows}` }"
            >{{ box.id }}</span
          >
        </div>
      </div>
      <BaseBadge
        v-if="total > 1"
        :label="String(number)"
        color="neutral"
        variant="outline"
        class="layout-card-number"
        :title="`Tried ${number} of ${total}`"
      />
    </template>
    <template #status>
      <span class="layout-card-count">{{ boxes.length }} slot{{ boxes.length === 1 ? '' : 's' }}</span>
      <BaseBadge v-if="changed" color="primary" variant="subtle" label="Changed since live" />
      <BaseBadge v-if="variants" color="warning" variant="subtle" :label="`${variants} variant${variants === 1 ? '' : 's'}`" />
    </template>
    <template v-if="editable" #menu>
      <BaseDropdownMenu :items="menu" :content="{ align: 'end' }">
        <BaseButton icon="i-lucide-ellipsis" size="xs" color="neutral" variant="ghost" :aria-label="`More for ${layout.name ?? layout.id}`" />
      </BaseDropdownMenu>
    </template>
  </PreviewCard>
</template>

<style scoped>
.layout-card-stage {
  display: flex;
  height: 100%;
  align-items: safe center;
  justify-content: center;
}

.layout-card-page {
  display: grid;
  width: 72%;
  grid-auto-rows: 1.75rem;
  gap: 0.25rem;
  padding: 0.5rem;
  border-radius: 0.625rem;
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow-drop);
  transition: transform 150ms var(--editor-ease);
}

.layout-card:hover .layout-card-page {
  transform: scale(1.03);
}

@media (prefers-reduced-motion: reduce) {
  .layout-card-page {
    transition: none;
  }
}

.layout-card-count {
  color: var(--editor-text-muted);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

.layout-card-box {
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

.layout-card-box[data-hidden] {
  background: none;
  box-shadow: inset 0 0 0 1px var(--editor-border-strong);
  color: var(--editor-text-dimmed);
}

.layout-card-number {
  position: absolute;
  top: 0.625rem;
  left: 0.625rem;
}

.layout-card-when[data-never] {
  color: var(--editor-warning);
}
</style>
