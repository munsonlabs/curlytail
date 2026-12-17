<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseInput, FileDrop } from '@curlytail/pegboard'
import type { Sent } from '../upload'
import { zipAmong } from './extensionCard'

defineProps<{ busy?: boolean }>()
const emit = defineEmits<{ add: [sent: Sent] }>()
const url = ref('')

async function take(files: File[]) {
  const file = zipAmong(files)
  if (file) emit('add', { name: file.name, zip: new Uint8Array(await file.arrayBuffer()) })
}

function fetchIt() {
  const address = url.value.trim()
  if (!address) return
  emit('add', { url: address })
  url.value = ''
}
</script>

<template>
  <div class="extension-add">
    <FileDrop
      accept=".zip,application/zip"
      label="Add an extension"
      button="Choose a zip…"
      description="Or drop a zip of its build here"
      :busy="busy"
      busy-label="Keeping it…"
      :ui="{ root: 'extension-add-drop' }"
      @files="take"
    />
    <form class="extension-add-form" @submit.prevent="fetchIt">
      <BaseInput
        v-model="url"
        type="url"
        size="sm"
        icon="i-lucide-link"
        placeholder="Or a zip’s address, or a dev server’s module"
        aria-label="An extension’s address"
        :disabled="busy"
        class="extension-add-url"
      />
      <BaseButton type="submit" label="Add" size="sm" color="neutral" variant="soft" :disabled="busy || !url.trim()" />
    </form>
  </div>
</template>

<style scoped>
.extension-add {
  display: flex;
  height: 15rem;
  flex-direction: column;
  gap: 0.75rem;
}

.extension-add :deep(.extension-add-drop) {
  flex: 1;
}

.extension-add-form {
  display: flex;
  gap: 0.5rem;
}

.extension-add-url {
  min-width: 0;
  flex: 1;
}
</style>
