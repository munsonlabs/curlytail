<script setup lang="ts">
import { computed } from 'vue'
import { DrawerClose, DrawerContent, DrawerHandle, DrawerOverlay, DrawerPortal, DrawerRoot, DrawerTrigger } from 'vaul-vue'
import BaseButton from '../BaseButton/BaseButton.vue'
import BaseDialogHeading from '../BaseDialogHeading/BaseDialogHeading.vue'
import { closeOnlyFrom } from '../../../utils/dismiss'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import { useLabels } from '../../../composables/useLabels'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import type { BaseDrawerProps } from './scripts/BaseDrawer.types'

const props = withDefaults(defineProps<BaseDrawerProps>(), {
  side: 'bottom',
  transition: true,
  overlay: true,
  handle: true,
  dismissible: true,
  modal: true,
  portal: true,
})
const open = defineModel<boolean>('open', { default: false })
const activeSnapPoint = defineModel<number | string | null>('activeSnapPoint')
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
const labels = useLabels()
const closeIt = () => (open.value = false)
const shownSide = useDrawnSide(() => props.side)
const dismissal = computed(() => closeOnlyFrom(props.dismissible, () => emit('close:prevent')))
const titled = computed(() => !!(props.title || slots.title))
const described = computed(() => !!(props.description || slots.description))
const headed = computed(() => !!(slots.header || titled.value || described.value || props.close || slots.actions))
</script>

<template>
  <DrawerRoot
    v-model:open="open"
    v-model:active-snap-point="activeSnapPoint"
    :direction="shownSide"
    :snap-points="snapPoints"
    :dismissible="dismissible"
    :modal="modal"
  >
    <DrawerTrigger v-if="slots.default" as-child>
      <slot :open="open" />
    </DrawerTrigger>
    <DrawerPortal :to="portalTarget" :disabled="!portal">
      <DrawerOverlay v-if="overlay" data-slot="overlay" :data-transition="transition || undefined" :class="['base-drawer-overlay', ui?.overlay]" />
      <DrawerContent
        v-bind="content"
        data-slot="content"
        :data-side="shownSide"
        :data-transition="transition || undefined"
        :data-snaps="snapPoints?.length ? '' : undefined"
        :class="['base-drawer', ui?.content]"
        :data-dismissible="dismissible ? undefined : 'false'"
        v-on="dismissal"
      >
        <DrawerHandle v-if="handle" data-slot="handle" :class="['base-drawer-handle', ui?.handle]" />
        <BaseDialogHeading :title="title" :description="description" :unseen="slots.content ? 'all' : 'missing'">
          <template v-if="slots.title" #title><slot name="title" /></template>
          <template v-if="slots.description" #description><slot name="description" /></template>
        </BaseDialogHeading>

        <slot name="content" :close="closeIt">
          <div data-slot="container" :class="['base-drawer-container', ui?.container]">
            <div v-if="headed" data-slot="header" :class="['base-drawer-header', ui?.header]">
              <slot name="header" :close="closeIt">
                <BaseDialogHeading :title="title" :description="description" :ui="ui">
                  <template v-if="slots.title" #title><slot name="title" /></template>
                  <template v-if="slots.description" #description><slot name="description" /></template>
                </BaseDialogHeading>
                <div v-if="slots.actions || close" data-slot="actions" :class="['base-drawer-actions', ui?.actions]">
                  <slot name="actions" />
                  <DrawerClose v-if="close" as-child>
                    <BaseButton
                      icon="i-lucide-x"
                      color="neutral"
                      variant="ghost"
                      :aria-label="labels.close"
                      data-slot="close"
                      :class="['base-drawer-close', ui?.close]"
                    />
                  </DrawerClose>
                </div>
              </slot>
            </div>
            <div v-if="slots.body" data-slot="body" :class="['base-drawer-body', ui?.body]"><slot name="body" :close="closeIt" /></div>
            <div v-if="slots.footer" data-slot="footer" :class="['base-drawer-footer', ui?.footer]"><slot name="footer" :close="closeIt" /></div>
          </div>
        </slot>
      </DrawerContent>
    </DrawerPortal>
  </DrawerRoot>
</template>
<style src="./styles/BaseDrawer.sheet.css"></style>
