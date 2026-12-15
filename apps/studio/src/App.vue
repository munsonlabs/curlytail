<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { Definition, Values } from '@curlytail/core'
import { computed, onMounted, ref, watch } from 'vue'
import { asJson, readJson } from './json'
import { studioKit } from './kit'
import { sample, sampleValues } from './sample'
import { healthSentence, publishSample, serverHealth } from './server'

const status = ref('Asking the server…')
const published = ref('')

const definitionText = ref(asJson(sample))
const valuesText = ref(asJson(sampleValues))
const definitionRead = computed(() => readJson<Definition>(definitionText.value))
const valuesRead = computed(() => readJson<Values>(valuesText.value))

const definition = ref(sample)
const values = ref(sampleValues)
watch(definitionRead, (read) => read.value && (definition.value = read.value))
watch(valuesRead, (read) => read.value && (values.value = read.value))

onMounted(async () => {
  status.value = healthSentence(await serverHealth())
})

async function publish() {
  published.value = await publishSample(definition.value)
}
</script>

<template>
  <main class="studio">
    <h1>Curlytail studio</h1>
    <p class="studio-status">{{ status }}</p>
    <div class="studio-workbench">
      <section class="studio-preview" aria-label="Preview">
        <Widget :kit="studioKit" :definition="definition" :values="values" />
      </section>
      <section class="studio-json" aria-label="JSON">
        <label class="studio-json-label" for="definition-json">Definition</label>
        <textarea id="definition-json" v-model="definitionText" class="studio-json-text studio-json-definition" spellcheck="false" />
        <p v-if="definitionRead.problem" class="studio-json-problem">{{ definitionRead.problem }}</p>
        <label class="studio-json-label" for="values-json">Values</label>
        <textarea id="values-json" v-model="valuesText" class="studio-json-text studio-json-values" spellcheck="false" />
        <p v-if="valuesRead.problem" class="studio-json-problem">{{ valuesRead.problem }}</p>
      </section>
    </div>
    <button class="studio-publish" type="button" @click="publish">Publish a sample</button>
    <p class="studio-published" aria-live="polite">{{ published }}</p>
  </main>
</template>

<style scoped>
.studio {
  max-width: 72rem;
  margin: 4rem auto;
  padding: 0 1rem;
}

.studio-status {
  color: GrayText;
}

.studio-workbench {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
  gap: 1.5rem;
  align-items: start;
}

.studio-json {
  display: grid;
  gap: 0.4rem;
  margin: 1.5rem 0;
}

.studio-json-label {
  font-size: 0.8rem;
  font-weight: 600;
}

.studio-json-text {
  font-family: ui-monospace, monospace;
  font-size: 0.8rem;
  padding: 0.6rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  resize: vertical;
}

.studio-json-definition {
  min-height: 22rem;
}

.studio-json-values {
  min-height: 6rem;
}

.studio-json-problem {
  margin: 0;
  color: #dc2626;
  font-size: 0.8rem;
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
