<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseFormField, BaseInput, EditorModal, useCopy } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const copy = useCopy()
const said = ref('Nothing yet.')

const renaming = ref(false)
const saving = ref(false)
const title = ref('')
async function rename() {
  saving.value = true
  await new Promise((done) => setTimeout(done, 900))
  saving.value = false
  renaming.value = false
  said.value = `Renamed to "${title.value}".`
}

const deleting = ref(false)
const importing = ref(false)
const exporting = ref(false)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Kinds">
      <SpecimenItem label="Enter confirms">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-text-cursor-input" label="A form" @click="renaming = true" />
      </SpecimenItem>
      <SpecimenItem label="Cancel or do it">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-circle-help" label="A question" @click="deleting = true" />
      </SpecimenItem>
      <SpecimenItem label="An icon and a colour">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-upload" label="Its own button" @click="importing = true" />
      </SpecimenItem>
      <SpecimenItem label="More in its footer">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-copy" label="With its own actions" @click="exporting = true" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="What it did">
      <p class="modal-demo-said" aria-live="polite">{{ said }}</p>
    </SpecimenRow>
  </SpecimenSheet>

  <EditorModal
    v-model:open="renaming"
    title="Rename"
    description="Enter saves, as the button does."
    :busy="saving"
    :disabled="!title"
    @confirm="rename"
  >
    <BaseFormField label="Title">
      <BaseInput v-model="title" placeholder="Home" autofocus class="modal-demo-input" />
    </BaseFormField>
  </EditorModal>

  <EditorModal v-model:open="deleting" title="Delete the card?" confirm="Delete" @confirm="((deleting = false), (said = 'Deleted the card.'))">
    <p>It goes from every page that shows it. You can undo this.</p>
  </EditorModal>

  <EditorModal
    v-model:open="importing"
    title="Import"
    confirm="Import"
    confirm-icon="i-lucide-upload"
    confirm-color="primary"
    @confirm="((importing = false), (said = 'Imported.'))"
  >
    <p>The confirm button has an icon and a colour of its own.</p>
  </EditorModal>

  <EditorModal v-model:open="exporting" title="Export" confirm="Done" @confirm="exporting = false">
    <pre>{ "id": "card" }</pre>
    <template #actions>
      <BaseButton label="Copy" icon="i-lucide-copy" color="neutral" variant="outline" @click="copy('{ &quot;id&quot;: &quot;card&quot; }')" />
    </template>
  </EditorModal>
</template>

<style scoped>
.modal-demo-said {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
.modal-demo-input {
  width: 100%;
}
</style>
