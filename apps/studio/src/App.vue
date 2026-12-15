<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { healthSentence, publishSample, serverHealth } from './server'

const status = ref('Asking the server…')
const published = ref('')

onMounted(async () => {
  status.value = healthSentence(await serverHealth())
})

async function publish() {
  published.value = await publishSample()
}
</script>

<template>
  <main class="studio">
    <h1>Curlytail studio</h1>
    <p class="studio-status">{{ status }}</p>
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

.studio-publish {
  font: inherit;
  padding: 0.4rem 0.9rem;
}

.studio-published {
  font-family: ui-monospace, monospace;
  font-size: 0.875rem;
}
</style>
