import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A dialog making something with a name and an id: the id follows the name (`slugify`) until it's typed itself. Its slot is for whatever else is chosen as it's made; Create waits for `ready`, and for an id with no `error`.",
  props: {
    title: "The dialog's title.",
    description: 'A line under the title, saying more.',
    confirm: 'What the button that creates it says: the `nameIdModalCreate` label unless said.',
    placeholder: "What the name might be, shown while it's empty (the `nameIdModalPlaceholder` label unless said); the id's is made from it.",
    idDescription: "A line under the id's field, saying what the id is for.",
    error: "What's wrong with the id, shown under its field; Create waits until there's none.",
    limit: 'The most characters an id made from the name may have; no limit when left out.',
    busy: "Spins the Create button and keeps the dialog open until it's done.",
    ready: 'Whether what else is chosen in its slot is done; Create waits for it.',
    slugify: 'Makes the id from the name, until the id is typed itself.',
    ui: 'Classes for its parts: `name` and `id` their fields, and `EditorModal`’s.',
  },
  howItWorks: [
    'It’s an `EditorModal` with two fields and a watcher.',
    'Each change to the name sets the id to `slugify(name)` (cut to `limit`), unless the id has been typed into, which sets `idTouched`.',
    'Closing the dialog clears `idTouched`, so the next time it opens, the id follows the name again.',
    'Create is held back (`disabled`) until there’s an id, no `error`, and the dialog is `ready`.',
  ],
  tryIt: 'Make a page: the id follows the name until you type one.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, NameIdModal } from '@munsonlabs/pegboard'

const open = ref(false)
const name = ref('')
const id = ref('')
const create = () => {
  console.log('Made', name.value, 'as', id.value)
  open.value = false
}
</script>

<template>
  <BaseButton label="New page" icon="i-lucide-plus" @click="open = true" />
  <NameIdModal v-model:open="open" v-model:name="name" v-model:id="id" title="New page" @create="create" />
</template>`,
}
