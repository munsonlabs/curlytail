<script setup lang="ts">
import { computed } from 'vue'
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTrigger } from 'reka-ui'
import BaseButton from '../BaseButton/BaseButton.vue'
import BaseDialogHeading from '../BaseDialogHeading/BaseDialogHeading.vue'
import { closeOnlyFrom } from '../../../utils/dismiss'
import { useLabels } from '../../../composables/useLabels'
import { providePortalTarget, usePortalTarget } from '../../../composables/usePortalTarget'
import type { BaseSlideoverProps } from './scripts/BaseSlideover.types'

const props = withDefaults(defineProps<BaseSlideoverProps>(), {
  side: 'end',
  transition: true,
  overlay: true,
  close: true,
  dismissible: true,
  modal: true,
  portal: true,
})
const open = defineModel<boolean>('open')
const emit = defineEmits<{ 'close:prevent': [] }>()
const slots = defineSlots<{
  default?: (props: { open: boolean }) => unknown
  content?: (props: { close: () => void }) => unknown
  header?: (props: { close: () => void }) => unknown
  title?: () => unknown
  description?: () => unknown
  actions?: () => unknown
  body?: (props: { close: () => void }) => unknown
  footer?: (props: { close: () => void }) => unknown
}>()

const portalTarget = usePortalTarget()
// Opened somewhere else (`to`, a side a panel's pinned to), what opens from it (a menu, a popover) opens there too: back
// in the page beside it, it would be clipped by the page's box.
providePortalTarget(computed(() => props.to ?? portalTarget.value ?? null))
const labels = useLabels()
const dismissal = computed(() => closeOnlyFrom(props.dismissible, () => emit('close:prevent')))
const titled = computed(() => !!(props.title || slots.title))
const described = computed(() => !!(props.description || slots.description))
const headed = computed(() => !!(slots.header || titled.value || described.value || props.close || slots.actions))
</script>

<template>
  <DialogRoot v-slot="{ open: isOpen, close: closeIt }" v-model:open="open" :modal="modal">
    <DialogTrigger v-if="slots.default" as-child>
      <slot :open="isOpen" />
    </DialogTrigger>
    <DialogPortal :to="to ?? portalTarget" :disabled="!portal">
      <DialogOverlay v-if="overlay" data-slot="overlay" :data-transition="transition || undefined" :class="['base-slideover-overlay', ui?.overlay]" />
      <DialogContent
        v-bind="content"
        data-slot="content"
        :data-side="side"
        :data-inset="inset || undefined"
        :data-transition="transition || undefined"
        :class="['base-slideover', ui?.content]"
        :data-dismissible="dismissible ? undefined : 'false'"
        v-on="dismissal"
      >
        <BaseDialogHeading :title="title" :description="description" :unseen="slots.content ? 'all' : 'missing'">
          <template v-if="slots.title" #title><slot name="title" /></template>
          <template v-if="slots.description" #description><slot name="description" /></template>
        </BaseDialogHeading>

        <slot name="content" :close="closeIt">
          <div data-slot="container" :class="['base-slideover-container', ui?.container]">
            <div v-if="headed" data-slot="header" :class="['base-slideover-header', ui?.header]">
              <slot name="header" :close="closeIt">
                <BaseDialogHeading :title="title" :description="description" :ui="ui">
                  <template v-if="slots.title" #title><slot name="title" /></template>
                  <template v-if="slots.description" #description><slot name="description" /></template>
                </BaseDialogHeading>
                <div v-if="slots.actions || close" data-slot="actions" :class="['base-slideover-actions', ui?.actions]">
                  <slot name="actions" />
                  <DialogClose v-if="close" as-child>
                    <BaseButton
                      icon="i-lucide-x"
                      color="neutral"
                      variant="ghost"
                      :aria-label="labels.close"
                      data-slot="close"
                      :class="['base-slideover-close', ui?.close]"
                    />
                  </DialogClose>
                </div>
              </slot>
            </div>
            <div data-slot="body" :class="['base-slideover-body', ui?.body]"><slot name="body" :close="closeIt" /></div>
            <div v-if="slots.footer" data-slot="footer" :class="['base-slideover-footer', ui?.footer]">
              <slot name="footer" :close="closeIt" />
            </div>
          </div>
        </slot>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped src="./styles/BaseSlideover.css"></style>
