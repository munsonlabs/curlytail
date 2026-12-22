<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { BaseAlert, BaseCaption, EditorModal, FileDrop, IssueList } from '@curlytail/pegboard'
import { listedIssues } from '../json/listedIssues'
import { readImport } from './imported'

// CodeMirror loads with the first JSON shown, not with the page.
const JsonEditor = defineAsyncComponent(() => import('@curlytail/pegboard/json').then((json) => json.JsonEditor))

const open = defineModel<boolean>('open', { default: false })
const props = withDefaults(defineProps<{ kit: Kit; widgets?: readonly Definition[] }>(), { widgets: () => [] })
const emit = defineEmits<{ import: [definitions: Definition[]] }>()

const text = ref('')
watch(open, (opened) => opened && (text.value = ''))
const read = computed(() => readImport(props.kit, text.value, props.widgets))
const ready = computed(() => !!read.value?.admitted.length && !read.value.error)
const replaces = (definition: Definition) => props.widgets.find((each) => each.id === definition.id)

async function pick(files: File[]) {
  const file = files[0]
  if (file) text.value = await file.text()
}
function confirm() {
  emit('import', read.value?.admitted.map((each) => each.definition) ?? [])
  open.value = false
}
</script>

<template>
  <EditorModal
    v-model:open="open"
    title="Import"
    description="A widget, or a list of them, as JSON: pasted, or a file from Export. Each is checked against this kit before it’s added."
    confirm="Import"
    confirm-icon="i-lucide-import"
    confirm-color="primary"
    :disabled="!ready"
    :ui="{ content: 'import-modal' }"
    @confirm="confirm"
  >
    <div class="import-modal-code">
      <JsonEditor v-model="text" label="JSON to import" placeholder='{ "version": 2, "id": "…", "root": { … } }' />
    </div>
    <FileDrop label="Or drop a file here" button="Choose a file" accept="application/json,.json" @files="pick" />
    <BaseAlert v-if="read?.error" color="error" variant="subtle" icon="i-lucide-circle-alert" :description="read.error" />
    <section v-for="{ definition, changes, problems } in read?.admitted ?? []" :key="definition.id" class="import-modal-widget">
      <BaseAlert
        :color="problems.length ? 'warning' : 'info'"
        variant="subtle"
        :icon="replaces(definition) ? 'i-lucide-replace' : 'i-lucide-plus'"
        :title="replaces(definition) ? `Replaces ${replaces(definition)!.name ?? definition.id}` : `Adds ${definition.name ?? definition.id}`"
        :description="changes.length ? changes.join(' ') : undefined"
      />
      <IssueList :items="listedIssues(problems)" none="Draws as written with this kit." />
    </section>
    <BaseCaption v-if="ready" text="Its problems stay listed under the JSON once it’s in, to fix there." />
  </EditorModal>
</template>

<style scoped>
/* The JSON editor reads Nuxt UI's variables: these are pegboard's. */
.import-modal-code {
  --ui-primary: var(--editor-primary);
  --ui-text: var(--editor-text);
  --ui-text-highlighted: var(--editor-text);
  --ui-text-muted: var(--editor-text-muted);
  --ui-text-dimmed: var(--editor-text-dimmed);
  --ui-bg: var(--editor-surface);
  --ui-bg-elevated: var(--editor-field);
  --ui-border: var(--editor-border);
  --font-mono: var(--editor-font-mono);
  display: flex;
  height: 16rem;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--editor-border);
  border-radius: var(--editor-radius-surface);
}

.import-modal-widget {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
</style>

<style>
.import-modal {
  max-width: 48rem;
}
</style>
