<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseTooltip, MarkTrail, PromptField } from '@curlytail/pegboard'
import type { AiService } from '../service'

// Asking the AI, as a card on a page: what to ask, sent with its button or ⌘↵, the studio's paw walking faintly behind it
// (pressed in while it answers). Its default slot is beside the button (what it's asked in); `#answer` is under it all.
// With no AI to ask, its foot says where to connect one, so the card is as tall either way and nothing moves when it
// learns which. `locked`, for someone who can't ask here, it can't be typed in, its placeholder saying why.
withDefaults(
  defineProps<{ placeholder: string; action?: string; running?: boolean; single?: boolean; disabled?: boolean; locked?: boolean; trail?: boolean }>(),
  {
    action: 'Make it',
    trail: true,
  },
)
const emit = defineEmits<{ ask: [text: string]; stop: [] }>()
const text = defineModel<string>('text', { default: '' })
const host = useHost()
const ai = host.service<AiService>('ai')!
const paw = host.branding.paw
const field = useTemplateRef<{ focus(): Promise<void> }>('field')
onMounted(() => void ai.checkOwn())

defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <div class="ask-card">
    <MarkTrail v-if="trail && paw" :mark="paw" :walking="running" />
    <PromptField
      ref="field"
      v-model="text"
      keep
      label="What to ask for"
      :placeholder="placeholder"
      :action="action"
      :single="single"
      :running="running"
      :disabled="disabled || ai.answering.value === 'no'"
      :locked="locked"
      @send="emit('ask', $event)"
      @stop="emit('stop')"
    >
      <template v-if="$slots.lead" #lead><slot name="lead" /></template>
      <template #foot>
        <slot />
        <BaseTooltip v-if="ai.answering.value === 'no'" text="No AI is connected to ask: connect one in Settings">
          <span class="ask-card-none">
            <BaseButton
              class="ask-card-none-wide"
              label="Connect an AI"
              icon="i-lucide-plug"
              size="xs"
              color="neutral"
              variant="soft"
              @click="ai.connectInSettings()"
            />
            <BaseButton
              class="ask-card-none-narrow"
              aria-label="Connect an AI"
              icon="i-lucide-plug"
              size="xs"
              color="neutral"
              variant="soft"
              square
              @click="ai.connectInSettings()"
            />
          </span>
        </BaseTooltip>
      </template>
      <template #after><slot name="answer" /></template>
    </PromptField>
  </div>
</template>

<style scoped>
.ask-card {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 40rem;
  container-type: inline-size;
}
.ask-card-none {
  display: flex;
  margin-inline-start: auto;
}
.ask-card-none-narrow {
  display: none;
}
@container (max-width: 30rem) {
  .ask-card-none-wide {
    display: none;
  }
  .ask-card-none-narrow {
    display: inline-flex;
  }
}
</style>
