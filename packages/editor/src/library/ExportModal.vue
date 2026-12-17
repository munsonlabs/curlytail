<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Definition } from '@curlytail/core'
import { BaseButton, BaseModal, EditorSegmented, download, useCopy } from '@curlytail/pegboard'

const open = defineModel<boolean>('open', { default: false })
const props = withDefaults(defineProps<{ widgets?: readonly Definition[]; selected?: Definition; name?: string }>(), {
  widgets: () => [],
  selected: undefined,
  name: 'widgets',
})
const copy = useCopy()

const tab = ref('widget')
watch(open, (opened) => opened && (tab.value = props.selected ? 'widget' : 'every'))
const tabs = computed(() => [
  ...(props.selected ? [{ label: 'This widget', value: 'widget' }] : []),
  { label: `Every widget (${props.widgets.length})`, value: 'every' },
])
// What Import takes back: a widget, or a list of them.
const exported = computed(() =>
  tab.value === 'widget' && props.selected
    ? { text: JSON.stringify(props.selected, null, 2), file: `${props.selected.id}.widget.json` }
    : { text: JSON.stringify(props.widgets, null, 2), file: `${props.name}.widgets.json` },
)
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Export"
    description="As JSON, for Import to bring back, here or in another library."
    :ui="{ content: 'export-modal' }"
  >
    <template #body>
      <div class="export-modal-body">
        <EditorSegmented v-model="tab" label="What to export" :items="tabs" class="export-modal-tabs" />
        <pre class="export-modal-text">{{ exported.text }}</pre>
      </div>
    </template>
    <template #footer>
      <div class="export-modal-actions">
        <BaseButton label="Copy" icon="i-lucide-copy" color="neutral" variant="outline" @click="copy(exported.text)" />
        <BaseButton :label="`Download ${exported.file}`" icon="i-lucide-download" color="neutral" @click="download(exported.file, exported.text)" />
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.export-modal-body {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.export-modal-tabs {
  align-self: flex-start;
}

.export-modal-text {
  max-height: 55vh;
  overflow: auto;
  padding: 0.75rem;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-field);
  font-family: var(--editor-font-mono);
  font-size: 0.75rem;
  line-height: 1.6;
}

.export-modal-actions {
  display: flex;
  width: 100%;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>

<style>
.export-modal {
  max-width: 48rem;
}
</style>
