<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseSpinner from '../../base/BaseSpinner/BaseSpinner.vue'
import { useLabels } from '../../../composables/useLabels'
import type { FileDropProps } from './scripts/FileDrop.types'

const props = withDefaults(defineProps<FileDropProps>(), {
  accept: '',
})
const emit = defineEmits<{
  files: [files: File[]]
}>()
const labels = useLabels()
const input = useTemplateRef<HTMLInputElement>('input')
const over = ref(false)
const closed = computed(() => props.disabled || props.busy)

/** Whether `file` is one `accept` allows: by its extension, its type, or a type's family (`image/*`). */
function allowed(file: File) {
  if (!props.accept) return true
  return props.accept.split(',').some((rule) => {
    const wanted = rule.trim().toLowerCase()
    if (wanted.startsWith('.')) return file.name.toLowerCase().endsWith(wanted)
    if (wanted.endsWith('/*')) return file.type.startsWith(wanted.slice(0, -1))
    return file.type === wanted
  })
}

function take(list: FileList | null | undefined) {
  const files = [...(list ?? [])].filter(allowed)
  const taken = props.multiple ? files : files.slice(0, 1)
  if (taken.length) emit('files', taken)
}
function drop(event: DragEvent) {
  over.value = false
  if (!closed.value) take(event.dataTransfer?.files)
}
function chosen(event: Event) {
  const field = event.target as HTMLInputElement
  if (!closed.value) take(field.files)
  field.value = ''
}
</script>

<template>
  <div
    data-slot="root"
    :class="['file-drop', ui?.root]"
    role="group"
    :aria-disabled="disabled || undefined"
    :data-over="over || undefined"
    :data-disabled="disabled || undefined"
    :data-busy="busy || undefined"
    :aria-busy="busy || undefined"
    @dragover.prevent="over = !closed"
    @dragleave="over = false"
    @drop.prevent="drop"
  >
    <slot>
      <BaseIcon name="i-lucide-upload" data-slot="icon" :class="['file-drop-icon', ui?.icon]" />
      <span data-slot="label" :class="['file-drop-label', ui?.label]">{{ label ?? labels.fileDropLabel }}</span>
    </slot>
    <span v-if="busy" data-slot="busy" :class="['file-drop-busy', ui?.busy]">
      <BaseSpinner size="sm" :label="busyLabel ?? labels.fileDropBusy" :class="['file-drop-spinner', ui?.spinner]" />
      <span aria-hidden="true">{{ busyLabel ?? labels.fileDropBusy }}</span>
    </span>
    <BaseButton
      v-else
      :label="button ?? labels.fileDropChoose"
      size="xs"
      color="neutral"
      variant="outline"
      :disabled="disabled"
      :class="ui?.button"
      @click="input?.click()"
    />
    <p v-if="description" data-slot="description" :class="['file-drop-description', ui?.description]">{{ description }}</p>
    <input ref="input" type="file" class="file-drop-input" :accept="accept || undefined" :multiple="multiple" @change="chosen" />
  </div>
</template>

<style scoped src="./styles/FileDrop.css"></style>
