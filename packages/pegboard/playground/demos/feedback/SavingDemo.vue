<script setup lang="ts">
import { ref } from 'vue'
import { BaseInput, EditorSegmented, pageHeld, SaveProblem, useSynced } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

// A pretend server: it keeps what it's sent, a moment later; or fails, as it's told to.
const onServer = ref('Rail strike called off')
const nextSave = ref('works')
const NEXT_SAVES = [
  { value: 'works', label: 'Works' },
  { value: 'fails', label: 'Fails' },
  { value: 'conflict', label: 'Someone else saved' },
]
const pause = () => new Promise((done) => setTimeout(done, 400))
async function save(value: string) {
  await pause()
  if (nextSave.value === 'fails') throw Object.assign(new Error('The network went away.'), { status: 503 })
  if (nextSave.value === 'conflict') throw Object.assign(new Error('Changed elsewhere.'), { status: 409 })
  onServer.value = value
}

const title = useSynced({ load: async () => (await pause(), onServer.value), save, empty: '' })
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="The next save">
      <EditorSegmented v-model="nextSave" :items="NEXT_SAVES" label="The next save" />
    </SpecimenRow>
    <SpecimenRow label="A title, saved a moment after each change">
      <BaseInput v-model="title.value.value" aria-label="Title" :disabled="!title.loaded.value || title.conflict.value" class="saving-demo-field" />
    </SpecimenRow>
    <SpecimenRow label="On the server">
      <p class="saving-demo-status" aria-live="polite">
        <template v-if="!title.loaded.value">Loading…</template>
        <template v-else-if="pageHeld">Saving… (leaving now would lose it)</template>
        <template v-else>Saved: “{{ onServer }}”</template>
      </p>
    </SpecimenRow>
    <SaveProblem :conflict="title.conflict.value" :error="title.saveError.value" :retry="title.retry" what="this page" />
  </SpecimenSheet>
</template>

<style scoped>
.saving-demo-field {
  width: 20rem;
  max-width: 100%;
}
.saving-demo-status {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
