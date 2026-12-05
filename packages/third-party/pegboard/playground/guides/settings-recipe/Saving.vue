<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseFormField, BaseInput, BaseSelect, BaseSwitch, Card, useNotify } from '@munsonlabs/pegboard'

interface Settings {
  name: string
  email: string
  weeklyEmail: boolean
  mentions: boolean
  startPage: string
}

const saved = ref<Settings>({ name: 'Ada Lovelace', email: 'ada@example.com', weeklyEmail: true, mentions: false, startPage: 'Overview' })
const settings = ref<Settings>({ ...saved.value })
const START_PAGES = ['Overview', 'Stories', 'Readers']

const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(saved.value))
const emailProblem = computed(() => (settings.value.email.includes('@') ? undefined : 'An email address has an @ in it.'))

const notify = useNotify()
const saving = ref(false)

// Here it waits a moment, as sending them to your server would.
const sendToServer = () => new Promise((resolve) => setTimeout(resolve, 600))

async function save() {
  saving.value = true
  try {
    await sendToServer()
    saved.value = { ...settings.value }
    notify('Settings saved')
  } catch (error) {
    notify.failed(error, 'Your settings weren’t saved')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="settings" @submit.prevent="save">
    <Card title="Profile" description="How others see you." icon="i-lucide-user" variant="raised">
      <div class="settings-fields">
        <BaseFormField label="Name" description="Shown beside what you write." icon="i-lucide-user" orientation="horizontal">
          <BaseInput v-model="settings.name" class="settings-input" />
        </BaseFormField>
        <BaseFormField label="Email" description="Where we write to you." icon="i-lucide-mail" orientation="horizontal" :error="emailProblem">
          <BaseInput v-model="settings.email" type="email" class="settings-input" />
        </BaseFormField>
      </div>
    </Card>

    <Card title="Notifications" description="What we tell you about." icon="i-lucide-bell" variant="raised">
      <div class="settings-fields">
        <BaseSwitch v-model="settings.weeklyEmail" label="A weekly email" description="How your stories did, every Monday." />
        <BaseSwitch v-model="settings.mentions" label="Mentions" description="When someone mentions you in a comment." />
      </div>
    </Card>

    <Card title="Appearance" description="How the app looks for you." icon="i-lucide-palette" variant="raised">
      <BaseFormField label="Start page" description="What opens first." icon="i-lucide-house" orientation="horizontal">
        <BaseSelect v-model="settings.startPage" :items="START_PAGES" class="settings-input" />
      </BaseFormField>
    </Card>

    <div class="settings-actions">
      <BaseButton label="Undo changes" color="neutral" variant="ghost" :disabled="!changed || saving" @click="settings = { ...saved }" />
      <BaseButton type="submit" label="Save" color="neutral" :loading="saving" :disabled="!changed || !!emailProblem" />
    </div>
  </form>
</template>

<style scoped>
.settings {
  display: grid;
  gap: 1rem;
  width: min(48rem, 100%);
}
.settings-fields {
  display: grid;
  gap: 0.75rem;
}
.settings-input {
  width: 100%;
}
.settings-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
