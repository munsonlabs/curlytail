<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseInput from '../../base/BaseInput/BaseInput.vue'
import BaseKbd from '../../base/BaseKbd/BaseKbd.vue'
import BaseSkeleton from '../../base/BaseSkeleton/BaseSkeleton.vue'
import BaseTextarea from '../../base/BaseTextarea/BaseTextarea.vue'
import AiRing from '../AiRing/AiRing.vue'
import { useLabels } from '../../../composables/useLabels'
import { isSendKey } from '../../../utils/prompt'
import type { PromptFieldProps } from './scripts/PromptField.types'

const props = withDefaults(defineProps<PromptFieldProps>(), {
  variant: 'card',
  icon: 'i-lucide-sparkles',
})
const emit = defineEmits<{
  send: [text: string]
  stop: []
  keydown: [event: KeyboardEvent]
  images: [files: File[]]
}>()
const text = defineModel<string>({ default: '' })
const labels = useLabels()
const root = ref<HTMLElement>()
const inline = computed(() => props.variant === 'inline')
const canSend = computed(() => Boolean(text.value.trim()) && !props.disabled && !props.locked && !props.running)

async function focus() {
  await nextTick()
  root.value?.querySelector<HTMLElement>('textarea, input')?.focus()
}
defineExpose({ focus })

function send() {
  if (!canSend.value) return
  emit('send', text.value.trim())
  if (!props.keep) text.value = ''
}

// Images pasted or dropped on it go to the parent, where it takes them; anything else is pasted or dropped as ever.
const takingImages = computed(() => props.takesImages && !props.locked && !props.running)
const imagesIn = (transfer: DataTransfer | null) => [...(transfer?.files ?? [])].filter((file) => file.type.startsWith('image/'))
const dropping = ref(false)
function take(event: ClipboardEvent | DragEvent, transfer: DataTransfer | null) {
  dropping.value = false
  const images = takingImages.value ? imagesIn(transfer) : []
  if (!images.length) return
  event.preventDefault()
  emit('images', images)
}
function onDragOver(event: DragEvent) {
  if (!takingImages.value || !event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  dropping.value = true
}

// The parent hears each key first (a list of its own to move through, Escape to close), and one it handles isn't sent.
function onKeydown(event: KeyboardEvent) {
  emit('keydown', event)
  if (event.defaultPrevented || !isSendKey(event)) return
  event.preventDefault()
  send()
}
</script>

<template>
  <form
    v-if="loading"
    data-slot="root"
    :class="['prompt-field', ui?.root]"
    :data-variant="variant"
    :data-single="single || undefined"
    data-loading
    aria-busy="true"
  >
    <component :is="inline ? AiRing : 'div'" data-slot="edge" :class="['prompt-field-edge', ui?.edge]">
      <div data-slot="row" :class="['prompt-field-row', ui?.row]">
        <div :class="['prompt-field-input', 'prompt-field-input-base', 'prompt-field-loading-text', ui?.input]">
          <BaseSkeleton class="prompt-field-loading-line" />
        </div>
      </div>
    </component>
    <div data-slot="foot" :class="['prompt-field-foot', ui?.foot]">
      <div data-slot="footStart" :class="['prompt-field-foot-start', ui?.footStart]"><BaseSkeleton class="prompt-field-loading-foot" /></div>
      <BaseSkeleton :class="['prompt-field-button', 'prompt-field-loading-button']" />
    </div>
  </form>
  <form
    v-else
    ref="root"
    data-slot="root"
    :class="['prompt-field', ui?.root]"
    :data-variant="variant"
    :data-single="single || undefined"
    :data-dropping="dropping || undefined"
    @submit.prevent="send"
    @paste="take($event, $event.clipboardData)"
    @dragover="onDragOver"
    @dragleave="dropping = false"
    @drop="take($event, $event.dataTransfer)"
  >
    <slot name="head" />
    <component :is="inline ? AiRing : 'div'" data-slot="edge" :class="['prompt-field-edge', ui?.edge]">
      <div data-slot="row" :class="['prompt-field-row', ui?.row]">
        <slot name="lead">
          <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['prompt-field-icon', ui?.icon]" />
        </slot>
        <slot name="before" />
        <BaseInput
          v-if="single"
          v-model="text"
          variant="none"
          :placeholder="placeholder ?? labels.promptFieldPlaceholder"
          :disabled="locked"
          :autofocus="autofocus"
          :class="['prompt-field-input', ui?.input]"
          :ui="{ base: 'prompt-field-input-base' }"
          :aria-label="label ?? labels.promptFieldLabel"
          autocomplete="off"
          spellcheck="false"
          @keydown="onKeydown"
        />
        <BaseTextarea
          v-else
          v-model="text"
          :rows="inline ? 2 : 3"
          variant="none"
          :placeholder="placeholder ?? labels.promptFieldPlaceholder"
          :disabled="locked"
          :autofocus="autofocus"
          :class="['prompt-field-input', ui?.input]"
          :ui="{ base: 'prompt-field-textarea-base' }"
          :aria-label="label ?? labels.promptFieldLabel"
          @keydown="onKeydown"
        />
      </div>
    </component>
    <slot name="below" />
    <div data-slot="foot" :class="['prompt-field-foot', ui?.foot]">
      <div data-slot="footStart" :class="['prompt-field-foot-start', ui?.footStart]"><slot name="foot" /></div>
      <BaseButton
        v-if="running"
        :label="labels.stop"
        icon="i-lucide-square"
        size="sm"
        color="neutral"
        variant="soft"
        :class="['prompt-field-button', ui?.stop]"
        @click="emit('stop')"
      />
      <BaseButton
        v-else
        type="submit"
        :label="action ?? labels.promptFieldSend"
        size="sm"
        :class="['prompt-field-button', 'prompt-field-send', ui?.send]"
        :disabled="!text.trim() || disabled || locked"
      >
        <template #trailing><BaseKbd value="⌘↵" variant="tint" /></template>
      </BaseButton>
    </div>
    <slot name="after" />
  </form>
</template>

<style scoped src="./styles/PromptField.css"></style>
<style src="./styles/PromptField.input.css"></style>
