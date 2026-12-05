<script setup lang="ts">
import { computed, useId } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseModal from '../../base/BaseModal/BaseModal.vue'
import { useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import EditorSheet from '../EditorSheet/EditorSheet.vue'
import type { EditorModalProps } from './scripts/EditorModal.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<EditorModalProps>(), {
  confirmColor: 'neutral',
})
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  confirm: []
}>()
const labels = useLabels()
const form = useId()
const dialogUi = computed(() => {
  const { form: _form, actions: _actions, ...dialog } = props.ui ?? {}
  return dialog
})
const narrow = useNarrowScreen()
// The form and the buttons, drawn once and placed in the modal or the sheet.
const [DefineForm, ReuseForm] = createReusableTemplate()
const [DefineButtons, ReuseButtons] = createReusableTemplate()

function submit() {
  if (!props.busy && !props.disabled) emit('confirm')
}
</script>

<template>
  <DefineForm>
    <form :id="form" data-slot="form" :class="['editor-modal-form', ui?.form]" @submit.prevent="submit">
      <slot />
    </form>
  </DefineForm>
  <DefineButtons>
    <div data-slot="actions" :class="['editor-modal-actions', ui?.actions]">
      <slot name="actions" />
      <BaseButton :label="cancel ?? labels.cancel" color="neutral" variant="ghost" :disabled="busy" @click="open = false" />
      <BaseButton
        :label="confirm ?? labels.save"
        :icon="confirmIcon"
        type="submit"
        :form="form"
        :color="confirmColor"
        :loading="busy"
        :disabled="disabled"
      />
    </div>
  </DefineButtons>

  <EditorSheet v-if="narrow" v-bind="$attrs" v-model:open="open" :title="title" :description="description" :dismissible="!busy" :ui="dialogUi">
    <template #body><ReuseForm /></template>
    <template #footer><ReuseButtons /></template>
  </EditorSheet>
  <BaseModal v-else v-bind="$attrs" v-model:open="open" :title="title" :description="description" :dismissible="!busy" :ui="dialogUi">
    <template #body><ReuseForm /></template>
    <template #footer><ReuseButtons /></template>
  </BaseModal>
</template>

<style scoped src="./styles/EditorModal.css"></style>
