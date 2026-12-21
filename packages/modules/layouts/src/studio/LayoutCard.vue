<script setup lang="ts">
import { computed } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { allSlots } from '@curlytail/core/editing'
import { LayoutSketch } from '@curlytail/editor'
import type { DraftStatus } from '@curlytail/editor'
import { BaseBadge, BaseButton, BaseDropdownMenu, plural, PreviewCard, StatusDot, useConfirmItem } from '@curlytail/pegboard'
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
    // Where it stands against the template layout it was copied from.
    status?: DraftStatus
    // Why the person can't change the layouts: what would is off, and the menu says so.
    cantChange?: string
  }>(),
  { editable: true, shadowedBy: undefined, changed: false, status: undefined, cantChange: undefined },
)
const emit = defineEmits<{ move: [by: number]; remove: []; discard: [] }>()
const slots = defineSlots<{ actions?: () => unknown }>()

const slotCount = computed(() => allSlots(props.layout).length)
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
        <LayoutSketch :layout="layout" class="layout-card-page" />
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
      <span class="layout-card-count">{{ plural(slotCount, 'slot') }}</span>
      <StatusDot v-if="status" :color="status.color">{{ status.label }}</StatusDot>
      <BaseBadge v-if="changed" color="primary" variant="subtle" label="Changed since live" />
      <BaseBadge v-if="variants" color="warning" variant="subtle" :label="plural(variants, 'variant')" />
    </template>
    <template v-if="slots.actions" #actions><slot name="actions" /></template>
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

.layout-card-number {
  position: absolute;
  top: 0.625rem;
  left: 0.625rem;
}

.layout-card-when[data-never] {
  color: var(--editor-warning);
}
</style>
