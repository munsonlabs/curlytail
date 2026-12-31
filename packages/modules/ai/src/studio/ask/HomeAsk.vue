<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useHost } from '@curlytail/editor/host'
import { BaseSelect, PromptStarters } from '@curlytail/pegboard'
import AskCard from './AskCard.vue'
import { type Starter, newWidgetStarters } from './starters'
import { libraryAi } from '../libraryAi'

// Home's ask box: what to make, and in which library, with things to start from under it (that library's app's own
// ideas, else a few of any). Asked, the library's overview makes it there (`?ask=`, read once and forgotten).
const host = useHost()
// Only those the person can change: what's asked for is saved to its drafts.
const libraries = computed(() => host.libraries.value.filter((library) => host.access.can('editor', library.id)))

const picked = ref<string>()
// The library picked, else the first that names an app, else the first.
const askIn = computed({
  get: () => {
    const list = libraries.value
    if (list.some((library) => library.id === picked.value)) return picked.value
    return (list.find((library) => host.appOf(library.id)) ?? list[0])?.id
  },
  set: (id) => (picked.value = id),
})
const items = computed(() => libraries.value.map((library) => ({ label: library.name, value: library.id })))
const starters = computed(() => newWidgetStarters(libraryAi(host, askIn.value)).slice(0, 3))
const text = ref('')
const card = useTemplateRef<{ focus(): void }>('card')

function start(starter: Starter) {
  text.value = starter.prompt
  card.value?.focus()
}
const ask = (question: string) => void host.go({ name: 'overview', params: { library: askIn.value! }, query: { ask: question } })
</script>

<template>
  <section v-if="libraries.length" class="home-ask">
    <AskCard ref="card" v-model:text="text" placeholder="Describe a widget to make" :disabled="!askIn" :send="ask">
      <BaseSelect
        v-model="askIn"
        :items="items"
        icon="i-lucide-library"
        size="xs"
        variant="soft"
        aria-label="In which library"
        class="home-ask-picker"
      />
    </AskCard>
    <PromptStarters :items="starters" :columns="3" class="home-ask-starters" @pick="start($event as Starter)" />
  </section>
</template>

<style scoped>
.home-ask {
  display: flex;
  width: 100%;
  max-width: 40rem;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  margin-inline: auto;
}
/* Quieter than a field: what it's asked in, not what's asked. */
:deep(.home-ask-picker) {
  --base-select-height: 1.375rem;
  --base-select-radius: 0.375rem;
  --base-select-padding-inline: 0.4375rem;
  --base-select-icon-size: 0.75rem;
  --base-select-soft-background: var(--editor-field);
  color: var(--editor-text-muted);
}
</style>
