<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseFormField, BaseInput, Card, StatusRow } from '@curlytail/pegboard'
import { aiOf } from '../service'

// The connection is this browser's: the token is the person's own, never the studio's.
const ai = aiOf(useHost())
const { state, connect, disconnect, check } = ai.connection
onMounted(() => {
  void check()
  void ai.checkOwn()
})

const url = ref(state.url || 'http://127.0.0.1:4317')
const token = ref(state.token)
const submit = () => connect(url.value.trim(), token.value.trim())
</script>

<template>
  <Card
    title="AI"
    description="What answers the prompt, the ask boxes and Match a website: the studio’s own, or a Curlytail AI on your machine."
    icon="i-lucide-sparkles"
    color="ai"
    variant="raised"
  >
    <div class="ai-settings">
      <StatusRow
        title="This studio’s own"
        :color="ai.ownStatus.value === 'on' || ai.ownStatus.value === 'hosted' ? 'success' : 'neutral'"
        :badge="ai.ownStatus.value === 'hosted' ? 'Hosted' : undefined"
        :note="
          ai.ownStatus.value === 'on'
            ? 'Its server answers, on the login of whoever runs it.'
            : ai.ownStatus.value === 'hosted'
              ? 'Its API answers, on the Claude API with a key only it holds.'
              : ai.ownStatus.value === 'checking'
                ? 'Asking…'
                : 'Its server runs no AI: connect one on your machine.'
        "
      />
      <StatusRow v-if="state.status === 'on'" title="Yours" badge="In use" :detail="state.url" note="Keep it running while you work." color="success">
        <template #actions><BaseButton label="Disconnect" size="sm" color="neutral" variant="soft" @click="disconnect" /></template>
      </StatusRow>
      <form v-else class="ai-settings-form" @submit.prevent="submit">
        <BaseFormField
          label="Address"
          description="A Curlytail AI on a machine with Claude Code signed in prints its address and a token."
          :error="state.status === 'error' ? state.error : undefined"
        >
          <BaseInput v-model="url" placeholder="http://127.0.0.1:4317" class="ai-settings-field" />
        </BaseFormField>
        <BaseFormField label="Token">
          <BaseInput v-model="token" type="password" autocomplete="off" class="ai-settings-field" />
        </BaseFormField>
        <div class="ai-settings-actions">
          <BaseButton
            label="Connect"
            type="submit"
            size="sm"
            color="neutral"
            :loading="state.status === 'checking'"
            :disabled="!url.trim() || !token.trim()"
          />
        </div>
      </form>
    </div>
  </Card>
</template>

<style scoped>
.ai-settings,
.ai-settings-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.ai-settings-field {
  width: 100%;
}
.ai-settings-actions {
  display: flex;
  justify-content: flex-end;
}
</style>
