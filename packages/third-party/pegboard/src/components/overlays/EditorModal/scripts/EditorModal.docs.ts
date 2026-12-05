import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A dialog as the editors have it, over `BaseModal`: a title, a form for its body, and Cancel beside the one thing to do. Enter in the form confirms, as the button does. `busy` spins the button and keeps the dialog open until it's done; `disabled` holds the button back until the form can be confirmed. On a phone it's a sheet from the bottom (`EditorSheet`) instead, with the same form and buttons. The confirm button's icon and colour are the caller's, for one that uploads or deletes, say. Anything else is the modal's own (a `class`).",
  props: {
    title: "The dialog's title.",
    description: 'A line under the title, saying more.',
    confirm: 'What the button that confirms says: the `save` label unless said.',
    confirmIcon: "The confirm button's icon, as `i-lucide-upload`; none when left out.",
    confirmColor: "The confirm button's colour, a `BaseColour` (`primary`, `error`); neutral when left out.",
    cancel: 'What the button that closes it says: the `cancel` label unless said.',
    busy: "Spins the confirm button and keeps the dialog open until it's done.",
    disabled: 'Holds the confirm button back until the form can be confirmed.',
    ui: 'Classes for its parts: `form` its body, `actions` around its buttons, and the modal’s (or, on a phone, the sheet’s) own.',
  },
  howItWorks: [
    'The body is a real `<form>`, with an id made by Vue’s `useId`.',
    'The confirm button sits in the footer, outside the form, but it’s `type="submit"` with `form="<that id>"`, so it still submits it. So does Enter in any field.',
    'The form’s submit handler emits `confirm` unless it’s `busy` or `disabled`.',
    'While `busy`, the button spins, Cancel is disabled, and the modal isn’t `dismissible`: Escape or a click outside can’t close it halfway through.',
  ],
  tryIt: 'Open each dialog. Enter confirms a form.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseFormField, BaseInput, EditorModal } from '@munsonlabs/pegboard'

const open = ref(false)
const title = ref('')
const rename = () => {
  console.log('Renamed to', title.value)
  open.value = false
}
</script>

<template>
  <BaseButton label="Rename" color="neutral" variant="outline" @click="open = true" />
  <EditorModal v-model:open="open" title="Rename" confirm="Save" :disabled="!title" @confirm="rename">
    <BaseFormField label="Title">
      <BaseInput v-model="title" autofocus />
    </BaseFormField>
  </EditorModal>
</template>`,
}
