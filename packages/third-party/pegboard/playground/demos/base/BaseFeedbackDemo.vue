<script setup lang="ts">
import { BaseAlert, BaseButton, BaseEmpty, useToaster, type BaseColour } from '@munsonlabs/pegboard'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: ('solid' | 'outline' | 'soft' | 'subtle')[] = ['solid', 'outline', 'soft', 'subtle']
const COLOURS: BaseColour[] = ['neutral', 'primary', 'success', 'warning', 'error', 'info']
const ALERTS: Record<string, { icon: string; title: string }> = {
  neutral: { icon: 'i-lucide-bell', title: 'Note' },
  primary: { icon: 'i-lucide-sparkles', title: 'New' },
  success: { icon: 'i-lucide-check', title: 'Saved' },
  warning: { icon: 'i-lucide-pencil', title: 'Edited' },
  error: { icon: 'i-lucide-server-off', title: 'Offline' },
  info: { icon: 'i-lucide-info', title: 'Tip' },
}

const toaster = useToaster()
const done = () => toaster.add({ title: 'Published', icon: 'i-lucide-check', color: 'neutral' })
const undoable = () =>
  toaster.add({
    title: 'Deleted Home',
    description: 'Undo puts it back.',
    icon: 'i-lucide-check',
    actions: [{ label: 'Undo', icon: 'i-lucide-undo-2', onClick: () => toaster.add({ title: 'Home is back' }) }],
  })
const failed = () =>
  toaster.add({ title: 'Couldn’t publish', description: 'Is the studio’s server running?', icon: 'i-lucide-server-off', color: 'error' })

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenGrid label="Alerts: colours and variants" :rows="COLOURS" :columns="VARIANTS" :row-name="named" :column-name="named">
      <template #default="{ row, column }">
        <BaseAlert :color="row" :variant="column" :icon="ALERTS[row].icon" :title="ALERTS[row].title" class="feedback-demo-cell" />
      </template>
    </SpecimenGrid>

    <SpecimenRow label="An alert in full: a line saying more, and an action">
      <BaseAlert
        color="neutral"
        variant="subtle"
        icon="i-lucide-server-off"
        title="No server"
        description="Is the studio’s server running?"
        :actions="[{ label: 'Try again', color: 'neutral', variant: 'outline', onClick: done }]"
        class="feedback-demo-alert"
      />
    </SpecimenRow>

    <SpecimenRow label="Toasts, from anywhere">
      <SpecimenItem label="Done"><BaseButton label="A toast" color="neutral" variant="outline" @click="done" /></SpecimenItem>
      <SpecimenItem label="With an action">
        <BaseButton label="An undoable toast" color="neutral" variant="outline" @click="undoable" />
      </SpecimenItem>
      <SpecimenItem label="Gone wrong"><BaseButton label="A failed toast" color="error" variant="soft" @click="failed" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Empty states">
      <SpecimenItem label="With an action">
        <BaseEmpty
          icon="i-lucide-history"
          title="No versions yet"
          description="Each one you publish is kept here."
          :actions="[{ label: 'Publish one', color: 'neutral', variant: 'outline', onClick: done }]"
          class="feedback-demo-empty"
        />
      </SpecimenItem>
      <SpecimenItem label="Small, with no frame">
        <BaseEmpty
          icon="i-lucide-search"
          title="Nothing matches"
          description="Try fewer words."
          size="sm"
          variant="none"
          class="feedback-demo-empty"
        />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.feedback-demo-cell {
  width: 7rem;
}
.feedback-demo-alert {
  width: 28rem;
  max-width: 100%;
}
.feedback-demo-empty {
  width: 15rem;
}
</style>
