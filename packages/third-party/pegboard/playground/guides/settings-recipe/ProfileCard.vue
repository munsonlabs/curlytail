<script setup lang="ts">
import { ref } from 'vue'
import { BaseFormField, BaseInput, Card } from '@munsonlabs/pegboard'

const name = ref('Ada Lovelace')
const email = ref('ada@example.com')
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
