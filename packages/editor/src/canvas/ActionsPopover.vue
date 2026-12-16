<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { BarPopover, BaseButton, BaseCaption, DescriptionList, formatWhen } from '@curlytail/pegboard'
import { useStudioState } from '../state/createStudio'
import type { LoggedCall } from '../types'

const studio = useStudioState()
// The newest seen, not how many: the log keeps fifty, and can be cleared.
const newestSeen = shallowRef<LoggedCall>()
const unseen = computed(() => studio.actionsLog.length > 0 && studio.actionsLog[0] !== newestSeen.value)
const seen = (open: boolean) => open && (newestSeen.value = studio.actionsLog[0])
const entries = computed(() =>
  studio.actionsLog.map((entry) => ({
    label: formatWhen(entry.at, 'time'),
    value: entry.blocked ? `${entry.call}, stopped by the kit’s guard` : entry.call,
  })),
)
const tip = computed(() => (studio.actionsLog[0] ? `Last asked: ${studio.actionsLog[0].call}` : 'What a widget asks of the app, tried in Try'))
</script>

<template>
  <BarPopover
    :ui="{ button: 'actions-popover-button' }"
    icon="i-lucide-activity"
    label="Actions"
    :tip="tip"
    :dot="unseen"
    width="28rem"
    @update:open="seen"
  >
    <div class="actions-popover">
      <div class="actions-popover-head">
        <BaseCaption text="What widgets asked of the app, logged, not run" />
        <BaseButton v-if="studio.actionsLog.length" label="Clear" size="xs" color="neutral" variant="link" @click="studio.clearActionsLog" />
      </div>
      <DescriptionList v-if="entries.length" class="actions-popover-log" :items="entries" orientation="horizontal" />
      <BaseCaption v-else text="Switch to Try (H), then tap something on the canvas, like a card." />
    </div>
  </BarPopover>
</template>

<style scoped>
.actions-popover {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 20rem;
  overflow-y: auto;
}

.actions-popover-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
</style>
