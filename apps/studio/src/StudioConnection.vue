<script setup lang="ts">
import {
  BaseBadge,
  BaseButton,
  BaseFormField,
  BaseInput,
  BasePopover,
  BaseSeparator,
  BaseVisuallyHidden,
  StatusDot,
  ThemeButton,
} from '@curlytail/pegboard'
import type { BaseColour } from '@curlytail/pegboard'

defineProps<{ appName?: string; loading: boolean; status: string; statusWord: string; statusColour: BaseColour }>()
const address = defineModel<string>('address', { required: true })
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ load: [] }>()
</script>

<template>
  <BasePopover v-model:open="open" :content="{ align: 'end' }">
    <BaseButton
      class="studio-app-open"
      icon="i-lucide-globe"
      trailing-icon="i-lucide-chevron-down"
      :label="appName ?? 'Open an app'"
      color="neutral"
      variant="ghost"
      :loading="loading"
    />
    <template #content>
      <form class="studio-app" @submit.prevent="emit('load')">
        <BaseFormField label="The app’s address" description="Where its build installed it: the folder holding its app.json.">
          <div class="studio-app-row">
            <BaseInput
              v-model="address"
              class="studio-app-box"
              :ui="{ base: 'studio-app-address' }"
              icon="i-lucide-globe"
              type="url"
              placeholder="https://app.example.com/curlytail"
              spellcheck="false"
              autofocus
            />
            <BaseButton class="studio-app-load" type="submit" label="Load" color="neutral" :loading="loading" />
          </div>
        </BaseFormField>
      </form>
    </template>
  </BasePopover>
  <BaseSeparator orientation="vertical" />
  <BaseBadge :color="statusColour" variant="soft">
    <StatusDot :color="statusColour" />
    {{ statusWord }}
    <BaseVisuallyHidden class="studio-status">{{ status }}</BaseVisuallyHidden>
  </BaseBadge>
  <ThemeButton />
</template>

<style scoped>
.studio-app {
  width: min(24rem, calc(100vw - 2rem));
  padding: 0.75rem;
}

.studio-app-row {
  display: flex;
  gap: 0.5rem;
}

.studio-app-box {
  flex: 1;
  min-width: 0;
}
</style>
