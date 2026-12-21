<script setup lang="ts">
import { computed } from 'vue'
import type { Kit } from '@curlytail/core'
import { Widget } from '@curlytail/core'
import {
  BaseBadge,
  BaseButton,
  BaseIcon,
  BaseTooltip,
  ConfirmButton,
  DisabledReason,
  PreviewCard,
  StatusDot,
  usePageScheme,
} from '@curlytail/pegboard'
import type { ShownExtension } from '../types/index'
import { blockPreview, contentsOf, sourceOf } from './extensionCard'

// `cantReload` and `cantRemove`, why the person can't: then each is off, saying so.
const props = withDefaults(
  defineProps<{ extension: ShownExtension; kit: Kit; removing?: boolean; reloading?: boolean; cantReload?: string; cantRemove?: string }>(),
  { removing: false, reloading: false, cantReload: undefined, cantRemove: undefined },
)
const emit = defineEmits<{ remove: []; reload: [] }>()
const scheme = usePageScheme()
const blocks = computed(() => props.extension.added ?? [])
const about = computed(() => [blocks.value.join(', '), contentsOf(props.extension), sourceOf(props.extension)].filter(Boolean).join(' · '))
const reloadTip = computed(() =>
  props.extension.dev !== undefined
    ? 'Load it again as its dev server has it now'
    : `Fetch ${props.extension.name} again from ${props.extension.from}`,
)
</script>

<template>
  <PreviewCard :title="extension.name" plain class="extension-card">
    <template #description><span :title="about">{{ about }}</span></template>
    <template #stage>
      <div class="extension-card-stage">
        <div v-if="blocks.length" class="extension-card-blocks" :data-many="blocks.length > 1 || undefined" inert>
          <div v-for="type in blocks" :key="type" class="extension-card-block">
            <Widget :kit="kit" :definition="blockPreview(type)" :data="{}" :scheme="scheme" />
          </div>
        </div>
        <div v-else class="extension-card-empty">
          <BaseIcon :name="extension.failed ? 'i-lucide-circle-alert' : 'i-lucide-blocks'" class="extension-card-empty-icon" />
          <p v-if="extension.failed" class="extension-card-error">{{ extension.failed }}</p>
        </div>
      </div>
    </template>
    <template #status>
      <BaseBadge v-if="extension.dev !== undefined" label="Dev link" color="warning" variant="subtle" />
      <StatusDot :color="extension.failed ? 'error' : 'success'">{{ extension.failed ? 'Didn’t load' : 'Loaded' }}</StatusDot>
    </template>
    <template #actions>
      <DisabledReason v-if="extension.dev !== undefined || extension.from" v-slot="{ off }" :reason="cantReload">
        <BaseTooltip :text="reloadTip" :disabled="off">
          <BaseButton
            icon="i-lucide-refresh-cw"
            size="xs"
            color="neutral"
            variant="ghost"
            :loading="reloading"
            :disabled="off"
            :aria-label="extension.dev !== undefined ? `Load ${extension.name} again` : `Fetch ${extension.name} again`"
            @click="emit('reload')"
          />
        </BaseTooltip>
      </DisabledReason>
      <DisabledReason v-slot="{ off }" :reason="cantRemove">
        <ConfirmButton
          :label="`Take ${extension.name} off`"
          :question="`Take ${extension.name} off?`"
          :tooltip="`Take ${extension.name} off: releases out there keep it`"
          asking-tooltip="Click again to take it off"
          icon="i-lucide-trash-2"
          icon-only
          size="xs"
          :loading="removing"
          :disabled="off"
          @confirm="emit('remove')"
        />
      </DisabledReason>
    </template>
  </PreviewCard>
</template>

<style scoped>
.extension-card-stage {
  display: flex;
  height: 100%;
  align-items: safe center;
  justify-content: center;
  padding: 1.25rem;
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
</style>
