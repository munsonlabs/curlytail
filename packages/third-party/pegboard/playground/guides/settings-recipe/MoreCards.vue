<script setup lang="ts">
import { ref } from 'vue'
import { BaseFormField, BaseInput, BaseSelect, BaseSwitch, Card } from '@munsonlabs/pegboard'

const name = ref('Ada Lovelace')
const email = ref('ada@example.com')
const weeklyEmail = ref(true)
const mentions = ref(false)
const startPage = ref('Overview')
const START_PAGES = ['Overview', 'Stories', 'Readers']
</script>

<template>
  <div class="settings">
    <Card title="Profile" description="How others see you." icon="i-lucide-user" variant="raised">
      <div class="settings-fields">
        <BaseFormField label="Name" description="Shown beside what you write." icon="i-lucide-user" orientation="horizontal">
          <BaseInput v-model="name" class="settings-input" />
        </BaseFormField>
        <BaseFormField label="Email" description="Where we write to you." icon="i-lucide-mail" orientation="horizontal">
          <BaseInput v-model="email" type="email" class="settings-input" />
        </BaseFormField>
      </div>
    </Card>

    <Card title="Notifications" description="What we tell you about." icon="i-lucide-bell" variant="raised">
      <div class="settings-fields">
        <BaseSwitch v-model="weeklyEmail" label="A weekly email" description="How your stories did, every Monday." />
        <BaseSwitch v-model="mentions" label="Mentions" description="When someone mentions you in a comment." />
      </div>
    </Card>

    <Card title="Appearance" description="How the app looks for you." icon="i-lucide-palette" variant="raised">
      <BaseFormField label="Start page" description="What opens first." icon="i-lucide-house" orientation="horizontal">
        <BaseSelect v-model="startPage" :items="START_PAGES" class="settings-input" />
      </BaseFormField>
    </Card>
  </div>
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
</style>
