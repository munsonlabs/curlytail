<script setup lang="ts">
import { computed, nextTick, onMounted, useAttrs, useTemplateRef, watch } from 'vue'
import { useFieldSize, useFormField } from '../../../composables/useFormField'
import { rowsToFit } from './scripts/textareaRows'
import type { BaseTextareaProps } from './scripts/BaseTextarea.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseTextareaProps>(), { rows: 3, maxrows: 0, color: 'primary', variant: 'outline' })
const value = defineModel<string | null>()
const attrs = useAttrs()
const field = useFormField()
const fieldSize = useFieldSize(() => props.size)

const el = useTemplateRef<HTMLTextAreaElement>('textarea')
const textareaAttrs = computed(() => {
  const { class: _class, style: _style, 'data-slot': _slot, ...rest } = attrs
  return rest
})
const focus = (options?: FocusOptions) => el.value?.focus(options)

function grow() {
  const textarea = el.value
  if (!props.autoresize || !textarea) return
  textarea.rows = props.rows
  const overflow = textarea.style.overflow
  textarea.style.overflow = 'hidden'
  const styles = getComputedStyle(textarea)
  const padding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom)
  textarea.rows = rowsToFit({ scrollHeight: textarea.scrollHeight, padding, lineHeight: parseFloat(styles.lineHeight) }, props.rows, props.maxrows)
  textarea.style.overflow = overflow
}
watch(value, () => nextTick(grow))
onMounted(() => {
  grow()
  if (props.autofocus) setTimeout(() => focus())
})
defineExpose({ el, focus })
</script>

<template>
  <div
    :data-slot="attrs['data-slot'] ?? 'root'"
    :class="['base-textarea', ui?.root, attrs.class]"
    :style="attrs.style as string"
    :data-color="color"
    :data-size="fieldSize"
    :data-variant="variant"
  >
    <textarea
      :id="field?.id"
      ref="textarea"
      v-model="value"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-describedby="field?.describedBy.value"
      :aria-invalid="field?.invalid.value || undefined"
      v-bind="textareaAttrs"
      data-slot="base"
      :data-autoresize="autoresize || undefined"
      :class="['base-textarea-field', ui?.base]"
    />
  </div>
</template>

<style scoped src="./styles/BaseTextarea.css"></style>
