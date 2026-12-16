<script setup lang="ts">
import { ref, watch } from 'vue'
import { BaseFormField, BaseInput, EditorModal } from '@curlytail/pegboard'
import { useStudio } from '../state/createStudio'
import { matchOf, rulesOf } from './conditions'
import type { Rule } from './conditions'
import MatchFields from './MatchFields.vue'

const open = defineModel<boolean>('open', { default: false })
const studio = useStudio()
const name = ref('')
const rules = ref<Rule[]>([])
watch(open, (opened) => {
  if (!opened || !studio.selected) return
  name.value = studio.selected.name ?? ''
  rules.value = rulesOf(studio.selected.match)
})

function save() {
  const match = matchOf(rules.value)
  studio.apply((draft) => {
    if (name.value.trim()) draft.name = name.value.trim()
    if (match.length) draft.match = match
    else delete draft.match
  })
  open.value = false
}
</script>

<template>
  <EditorModal
    v-model:open="open"
    title="When it draws"
    description="The first widget whose rules all hold for some data draws it."
    confirm="Save"
    @confirm="save"
  >
    <BaseFormField label="Name">
      <BaseInput v-model="name" />
    </BaseFormField>
    <BaseFormField label="Rules on the data">
      <MatchFields v-model:rules="rules" :samples="studio.samples" />
    </BaseFormField>
  </EditorModal>
</template>
