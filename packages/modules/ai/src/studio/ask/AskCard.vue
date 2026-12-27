<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseCaption, BaseTooltip, MarkTrail, PromptField } from '@curlytail/pegboard'
import { aiOf } from '../service'

// With no AI to ask, its foot says where to connect one: as tall either way, so nothing moves once it knows which.
const props = withDefaults(
  defineProps<{
    placeholder: string
    // Asks what's typed, saying whether it went: one that didn't is given back to change.
    send: (text: string) => Promise<boolean | void> | boolean | void
    action?: string
    running?: boolean
    single?: boolean
    disabled?: boolean
    locked?: boolean
    // An answer waits to be kept or discarded: nothing more is asked till it is.
    waiting?: boolean
    trail?: boolean
  }>(),
  {
    action: 'Generate',
    trail: true,
  },
)
const emit = defineEmits<{ stop: [] }>()
const text = defineModel<string>('text', { default: '' })
const host = useHost()
const ai = aiOf(host)
const paw = host.branding.paw
const field = useTemplateRef<{ focus(): Promise<void> }>('field')
onMounted(() => void ai.checkOwn())

async function ask(typed: string) {
  text.value = ''
  const went = await props.send(typed)
  if (went === false && !text.value) text.value = typed
}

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
      :disabled="disabled || waiting || ai.answering.value === 'no'"
      :locked="locked"
      @send="ask"
      @stop="emit('stop')"
    >
      <template v-if="$slots.lead" #lead><slot name="lead" /></template>
      <template v-if="waiting" #below><BaseCaption text="Keep or discard what’s waiting below to ask again." class="ask-card-waiting" /></template>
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
.ask-card-waiting {
  padding-inline: 0.75rem;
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
