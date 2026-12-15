<script setup lang="ts">
import { Widget } from '@curlytail/core'
import { onMounted, ref } from 'vue'
import { sample, sampleValues } from './sample'
import { healthSentence, publishSample, serverHealth } from './server'

const status = ref('Asking the server…')
const published = ref('')

onMounted(async () => {
  status.value = healthSentence(await serverHealth())
})

async function publish() {
  published.value = await publishSample(sample)
}
</script>

<template>
  <main class="studio">
    <h1>Curlytail studio</h1>
    <p class="studio-status">{{ status }}</p>
    <section class="studio-preview" aria-label="Preview">
      <Widget :definition="sample" :values="sampleValues" />
    </section>
    <button class="studio-publish" type="button" @click="publish">Publish a sample</button>
    <p class="studio-published" aria-live="polite">{{ published }}</p>
  </main>
</template>

<style scoped>
.studio {
  max-width: 40rem;
  margin: 4rem auto;
  padding: 0 1rem;
}

.studio-status {
  color: GrayText;
}

.studio-preview {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.studio-publish {
  font: inherit;
  padding: 0.4rem 0.9rem;
}

.studio-published {
  font-family: ui-monospace, monospace;
  font-size: 0.875rem;
}
</style>
