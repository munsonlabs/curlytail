<script setup lang="ts">
import { computed } from 'vue'
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { closeOnlyFrom } from '../../../utils/dismiss'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import type { BasePopoverProps } from './scripts/BasePopover.types'

const props = withDefaults(defineProps<BasePopoverProps>(), { dismissible: true, portal: true })
const open = defineModel<boolean>('open')
const emit = defineEmits<{ 'close:prevent': [] }>()
const slots = defineSlots<{
  default?: (props: { open: boolean }) => unknown
  content?: (props: { close: () => void }) => unknown
  anchor?: (props: { close: () => void }) => unknown
}>()

const content = computed(() => ({ side: 'bottom' as const, sideOffset: 8, collisionPadding: 8, ...props.content }))
const portalTarget = usePortalTarget()
const dismissal = computed(() => closeOnlyFrom(props.dismissible, () => emit('close:prevent')))
</script>

<template>
  <PopoverRoot v-slot="{ open: isOpen, close }" v-model:open="open" :modal="modal">
    <PopoverTrigger v-if="slots.default" as-child>
      <slot :open="isOpen" />
    </PopoverTrigger>
    <PopoverAnchor v-if="slots.anchor" as-child>
      <slot name="anchor" :close="close" />
    </PopoverAnchor>
    <PopoverPortal :to="portalTarget" :disabled="!portal">
      <PopoverContent
        v-bind="content"
        :reference="reference ?? undefined"
        data-slot="content"
        :class="['base-popover', ui?.content]"
        :data-dismissible="dismissible ? undefined : 'false'"
        v-on="dismissal"
      >
        <slot name="content" :close="close" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style src="./styles/BasePopover.content.css"></style>
