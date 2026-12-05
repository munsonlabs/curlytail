<script setup lang="ts">
import { ToastAction, ToastClose, ToastDescription, ToastRoot, ToastTitle } from 'reka-ui'
import BaseButton from '../BaseButton/BaseButton.vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { useLabels } from '../../../composables/useLabels'
import type { BaseToast } from '../../../types/base'
import type { BaseToasterParts } from './scripts/BaseToaster.types'

defineProps<{ toast: BaseToast; ui?: BaseToasterParts }>()
const emit = defineEmits<{ close: [] }>()
const labels = useLabels()
</script>

<template>
  <ToastRoot
    :open="toast.open"
    :duration="toast.duration"
    data-slot="root"
    :class="['base-toast', ui?.root]"
    :data-color="toast.color ?? 'primary'"
    @update:open="(open: boolean) => !open && emit('close')"
  >
    <BaseIcon v-if="toast.icon" :name="toast.icon" data-slot="icon" :class="['base-toast-icon', ui?.icon]" />
    <div data-slot="wrapper" :class="['base-toast-wrapper', ui?.wrapper]">
      <ToastTitle v-if="toast.title" data-slot="title" :class="['base-toast-title', ui?.title]">{{ toast.title }}</ToastTitle>
      <ToastDescription v-if="toast.description" data-slot="description" :class="['base-toast-description', ui?.description]">
        {{ toast.description }}
      </ToastDescription>
      <div v-if="toast.actions?.length" data-slot="actions" :class="['base-toast-actions', ui?.actions]">
        <ToastAction v-for="(action, index) in toast.actions" :key="index" :alt-text="action.label ?? labels.toastAction" as-child @click.stop>
          <BaseButton size="xs" color="neutral" variant="outline" v-bind="action" />
        </ToastAction>
      </div>
    </div>
    <ToastClose v-if="toast.close !== false" as-child>
      <BaseButton
        icon="i-lucide-x"
        size="sm"
        color="neutral"
        variant="link"
        :aria-label="labels.close"
        data-slot="close"
        :class="['base-toast-close', ui?.close]"
      />
    </ToastClose>
  </ToastRoot>
</template>

<style src="./styles/BaseToast.toast.css"></style>
