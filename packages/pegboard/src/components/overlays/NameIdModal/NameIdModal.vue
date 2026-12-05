<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseFormField from '../../base/BaseFormField/BaseFormField.vue'
import BaseInput from '../../base/BaseInput/BaseInput.vue'
import { useLabels } from '../../../composables/useLabels'
import { slugify as defaultSlugify } from '../../../utils/slugify'
import EditorModal from '../EditorModal/EditorModal.vue'
import type { NameIdModalProps } from './scripts/NameIdModal.types'

const props = withDefaults(defineProps<NameIdModalProps>(), {
  ready: true,
  slugify: defaultSlugify,
})
const emit = defineEmits<{
  create: []
}>()
const open = defineModel<boolean>('open', { default: false })
const name = defineModel<string>('name', { default: '' })
const id = defineModel<string>('id', { default: '' })
const labels = useLabels()
const namePlaceholder = computed(() => props.placeholder ?? labels.value.nameIdModalPlaceholder)
const modalUi = computed(() => {
  const { name: _name, id: _id, ...modal } = props.ui ?? {}
  return modal
})

// The id follows the name until it's typed itself; closing the dialog starts that again.
const idTouched = ref(false)
watch(name, (value) => idTouched.value || (id.value = props.slugify(value).slice(0, props.limit)))
watch(open, (value) => value || (idTouched.value = false))
</script>

<template>
  <EditorModal
    v-model:open="open"
    :title="title"
    :description="description"
    :confirm="confirm ?? labels.nameIdModalCreate"
    :busy="busy"
    :disabled="!id || !!error || !ready"
    :ui="modalUi"
    @confirm="emit('create')"
  >
    <BaseFormField :label="labels.nameIdModalName">
      <BaseInput v-model="name" :placeholder="namePlaceholder" :class="['name-id-modal-name', ui?.name]" autofocus />
    </BaseFormField>
    <BaseFormField :label="labels.nameIdModalId" :description="idDescription" :error="error">
      <BaseInput v-model="id" :placeholder="slugify(namePlaceholder)" :class="['name-id-modal-id', ui?.id]" @update:model-value="idTouched = true" />
    </BaseFormField>
    <slot />
  </EditorModal>
</template>

<style scoped src="./styles/NameIdModal.css"></style>
