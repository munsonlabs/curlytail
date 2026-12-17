<script setup lang="ts">
import { computed } from 'vue'
import type { Kit } from '@curlytail/core'
import { Widget } from '@curlytail/core'
import { BaseBadge, BaseButton, BaseIcon, BaseTooltip, Card, StatusDot, useConfirmTwice, usePageScheme } from '@curlytail/pegboard'
import type { ShownExtension } from '../types/index'
import { blockPreview, contentsOf, sourceOf } from './extensionCard'

const props = withDefaults(defineProps<{ extension: ShownExtension; kit: Kit; removing?: boolean; reloading?: boolean }>(), {
  removing: false,
  reloading: false,
})
const emit = defineEmits<{ remove: []; reload: [] }>()
const scheme = usePageScheme()
const blocks = computed(() => props.extension.added ?? [])
const removing = useConfirmTwice(() => emit('remove'))
const about = computed(() => [blocks.value.join(', '), contentsOf(props.extension), sourceOf(props.extension)].filter(Boolean).join(' · '))
const reloadTip = computed(() =>
  props.extension.dev !== undefined
    ? 'Load it again as its dev server has it now'
    : `Fetch ${props.extension.name} again from ${props.extension.from}`,
)
</script>

<template>
  <div class="extension-card">
    <Card variant="raised" :ui="{ root: 'extension-card-frame', body: 'extension-card-stage editor-stage', footer: 'extension-card-foot' }">
      <div v-if="blocks.length" class="extension-card-blocks" :data-many="blocks.length > 1 || undefined" inert>
        <div v-for="type in blocks" :key="type" class="extension-card-block">
          <Widget :kit="kit" :definition="blockPreview(type)" :data="{}" :scheme="scheme" />
        </div>
      </div>
      <div v-else class="extension-card-empty">
        <BaseIcon :name="extension.failed ? 'i-lucide-circle-alert' : 'i-lucide-blocks'" class="extension-card-empty-icon" />
        <p v-if="extension.failed" class="extension-card-error">{{ extension.failed }}</p>
      </div>
      <template #footer>
        <div class="extension-card-names">
          <p class="extension-card-name">{{ extension.name }}</p>
          <p class="extension-card-about" :title="about">{{ about }}</p>
        </div>
        <BaseBadge v-if="extension.dev !== undefined" label="Dev link" color="warning" variant="subtle" />
        <span class="extension-card-status">
          <StatusDot :color="extension.failed ? 'error' : 'success'" />
          {{ extension.failed ? 'Didn’t load' : 'Loaded' }}
        </span>
        <BaseTooltip v-if="extension.dev !== undefined || extension.from" :text="reloadTip">
          <BaseButton
            icon="i-lucide-refresh-cw"
            size="xs"
            color="neutral"
            variant="ghost"
            :loading="reloading"
            :aria-label="extension.dev !== undefined ? `Load ${extension.name} again` : `Fetch ${extension.name} again`"
            @click="emit('reload')"
          />
        </BaseTooltip>
        <BaseTooltip :text="removing.asking.value ? 'Click again to take it off' : `Take ${extension.name} off: releases out there keep it`">
          <BaseButton
            icon="i-lucide-trash-2"
            size="xs"
            :color="removing.asking.value ? 'error' : 'neutral'"
            :variant="removing.asking.value ? 'soft' : 'ghost'"
            :loading="props.removing"
            :aria-label="removing.asking.value ? `Take ${extension.name} off?` : `Take ${extension.name} off`"
            @click="removing.ask"
          />
        </BaseTooltip>
      </template>
    </Card>
  </div>
</template>

<style scoped>
.extension-card {
  height: 15rem;
}

.extension-card :deep(.extension-card-frame) {
  height: 100%;
  overflow: hidden;
}

.extension-card :deep(.extension-card-stage) {
  display: flex;
  min-height: 0;
  align-items: safe center;
  justify-content: center;
  overflow: hidden;
}

.extension-card-blocks {
  width: 100%;
  max-width: 18rem;
  pointer-events: none;
}

/* Several blocks two across and drawn small, so every card is the same size whatever it adds. */
.extension-card-blocks[data-many] {
  display: grid;
  max-width: none;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1.25rem;
  zoom: 0.5;
}

.extension-card-empty {
  display: flex;
  max-width: 24rem;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  text-align: center;
  color: var(--editor-text-dimmed);
}

.extension-card-empty-icon {
  width: 1.75rem;
  height: 1.75rem;
}

.extension-card-error {
  font-size: 0.75rem;
  color: var(--editor-error);
}

.extension-card :deep(.extension-card-foot) {
  flex-wrap: nowrap;
}

.extension-card-names {
  min-width: 0;
  flex: 1;
}

.extension-card-name {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.extension-card-about {
  overflow: hidden;
  font-size: 0.6875rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-text-dimmed);
}

.extension-card-status {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.6875rem;
  color: var(--editor-text-muted);
}
</style>
