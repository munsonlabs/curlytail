<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseCaption, BaseEmpty } from '@curlytail/pegboard'
import { useEditor } from '../state/createEditor'
import { addFetch } from './fetchEdit'
import FetchRow from './FetchRow.vue'

const editor = useEditor()
const fetches = computed(() => Object.entries(editor.selected?.fetch ?? {}))
</script>

<template>
  <section class="fetch-panel">
    <BaseEmpty v-if="!editor.selected" icon="i-lucide-cloud-off" description="Open a widget to give it data from a URL." variant="none" size="sm" />
    <BaseEmpty
      v-else-if="editor.selected.kind === 'component'"
      icon="i-lucide-cloud-off"
      description="A component fetches nothing: the widget using it does."
      variant="none"
      size="sm"
    />
    <template v-else>
      <FetchRow v-for="[name, spec] in fetches" :key="name" :name="name" :spec="spec" />
      <BaseCaption text="Read inside as fetch.<name>.data, while it’s .loading, or once it’s .failed." />
      <BaseButton
        class="fetch-panel-add"
        label="Fetch from a URL"
        icon="i-lucide-plus"
        size="xs"
        color="neutral"
        variant="soft"
        @click="editor.apply((draft) => void addFetch(draft))"
      />
    </template>
  </section>
</template>

<style scoped>
.fetch-panel {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
}

.fetch-panel-add {
  align-self: flex-start;
}
</style>
