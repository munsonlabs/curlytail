<script setup lang="ts">
import { BaseButton, formatBytes, formatWhen, useElapsed, useNotify } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const notify = useNotify()
const now = new Date()
const open = useElapsed(now)
const publish = () => Promise.reject(new Error('The server didn’t answer.')).catch(notify.failing('Not published'))
const remove = () => notify.undoable('Deleted Home', () => notify('Home is back'), { description: 'Undo puts it back.', icon: 'i-lucide-trash-2' })
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Toasts">
      <SpecimenItem label="notify()">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-check" label="Done" @click="notify('Published')" />
      </SpecimenItem>
      <SpecimenItem label="notify.undoable()">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-undo-2" label="Undoable" @click="remove" />
      </SpecimenItem>
      <SpecimenItem label="notify.failed()">
        <BaseButton
          color="neutral"
          variant="outline"
          icon="i-lucide-circle-x"
          label="Failed"
          @click="notify.failed(new Error('That id is taken.'))"
        />
      </SpecimenItem>
      <SpecimenItem label=".catch(notify.failing())">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-circle-alert" label="Failing" @click="publish" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="When, in the reader’s own way">
      <SpecimenItem label="formatWhen(now)">
        <span class="notify-demo-value">{{ formatWhen(now) }}</span>
      </SpecimenItem>
      <SpecimenItem label="formatWhen(now, 'day')">
        <span class="notify-demo-value">{{ formatWhen(now, 'day') }}</span>
      </SpecimenItem>
      <SpecimenItem label="formatWhen(now, 'time')">
        <span class="notify-demo-value">{{ formatWhen(now, 'time') }}</span>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="How big">
      <SpecimenItem label="formatBytes(912)">
        <span class="notify-demo-value">{{ formatBytes(912) }}</span>
      </SpecimenItem>
      <SpecimenItem label="formatBytes(2970)">
        <span class="notify-demo-value">{{ formatBytes(2970) }}</span>
      </SpecimenItem>
      <SpecimenItem label="formatBytes(1468006)">
        <span class="notify-demo-value">{{ formatBytes(1468006) }}</span>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="How long, counting">
      <SpecimenItem label="useElapsed(now)">
        <span class="notify-demo-value">Open for {{ open.text.value }}</span>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.notify-demo-value {
  padding: 0.375rem 0.625rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}
</style>
