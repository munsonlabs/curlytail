<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useHost } from '@curlytail/editor/host'

const notes = useHost().service('notes')
const library = String(useRoute().params.library)
const text = ref('')
const said = ref('')

onMounted(async () => {
  text.value = await notes.of(library).catch((error) => ((said.value = error.message), ''))
})

async function save() {
  said.value = await notes.save(library, text.value).then(
    () => 'Saved.',
    (error) => error.message,
  )
}
</script>

<template>
  <h1 class="notes-title">Notes</h1>
  <textarea v-model="text" class="notes-text" rows="8" aria-label="Notes" />
  <div class="notes-foot">
    <button class="notes-save" type="button" @click="save">Save</button>
    <span class="notes-said" aria-live="polite">{{ said }}</span>
  </div>
</template>

<style scoped>
.notes-title {
  margin: 0 0 0.5rem;
  font-size: 1.4rem;
}
.notes-text {
  box-sizing: border-box;
  width: 100%;
  font: inherit;
  padding: 0.5rem;
}
.notes-foot {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.5rem;
}
.notes-said {
  color: GrayText;
}
</style>
