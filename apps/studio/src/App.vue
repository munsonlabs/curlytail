<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/editing'
import { computed, onMounted, ref, watch } from 'vue'
import { asJson, readJson } from './json'
import { studioKit } from './kit'
import type { Story } from './kit'
import { quoteSample, sample, sampleStory } from './sample'
import { healthSentence, publishSample, serverHealth } from './server'

const status = ref('Asking the server…')
const published = ref('')

const definitionText = ref(asJson(sample))
const dataText = ref(asJson(sampleStory))
const definitionRead = computed(() => readJson<Definition>(definitionText.value))
const dataRead = computed(() => readJson<Story>(dataText.value))

const definition = ref(sample)
const data = ref(sampleStory)
watch(definitionRead, (read) => read.value && (definition.value = read.value))
watch(dataRead, (read) => read.value && (data.value = read.value))

const library = computed(() => [quoteSample, definition.value])
const picked = computed(() => matchDefinition(data.value, library.value))

const narrowPreview = ref(false)
const drawnVariant = ref('base')
const caption = computed(() => {
  if (!picked.value) return 'No widget’s match holds for this data'
  const drawnBy = `Drawn by “${picked.value.id}”`
  return drawnVariant.value === 'base' ? drawnBy : `${drawnBy}, as its “${drawnVariant.value}” variant`
})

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
        <div class="studio-preview-widths" role="group" aria-label="Preview width">
          <button type="button" class="studio-preview-width" :aria-pressed="!narrowPreview" @click="narrowPreview = false">Full</button>
          <button type="button" class="studio-preview-width studio-preview-narrow" :aria-pressed="narrowPreview" @click="narrowPreview = true">
            Narrow
          </button>
        </div>
        <p class="studio-preview-picked">{{ caption }}</p>
        <div class="studio-preview-frame" :class="{ 'studio-preview-frame-narrow': narrowPreview }">
          <Widget :kit="studioKit" :definitions="library" :data="data" @variant="drawnVariant = $event" />
        </div>
      </section>
      <section class="studio-json" aria-label="JSON">
        <label class="studio-json-label" for="definition-json">Definition</label>
        <textarea id="definition-json" v-model="definitionText" class="studio-json-text studio-json-definition" spellcheck="false" />
        <p v-if="definitionRead.problem" class="studio-json-problem">{{ definitionRead.problem }}</p>
        <label class="studio-json-label" for="data-json"
          >Data: the story the kit's sources read, a link drawn for each of its related; a "quote" draws the quote widget</label
        >
        <textarea id="data-json" v-model="dataText" class="studio-json-text studio-json-data" spellcheck="false" />
        <p v-if="dataRead.problem" class="studio-json-problem">{{ dataRead.problem }}</p>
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

.studio-json-data {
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

.studio-preview-widths {
  display: flex;
  gap: 0.4rem;
  margin: 0 0 0.75rem;
}

.studio-preview-width {
  font: inherit;
  font-size: 0.8rem;
  padding: 0.2rem 0.6rem;
}

.studio-preview-width[aria-pressed='true'] {
  font-weight: 600;
}

.studio-preview-frame {
  max-width: 100%;
}

.studio-preview-frame-narrow {
  width: 260px;
}

.studio-preview-picked {
  margin: 0 0 0.75rem;
  color: GrayText;
  font-size: 0.8rem;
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
