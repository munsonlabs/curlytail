<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { Scheme } from '@curlytail/core'
import { createPublication, hasErrors, matchDefinition } from '@curlytail/core/editing'
import { createStudio, JsonPanel, PropsPanel, provideStudio, StudioCanvas } from '@curlytail/editor'
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { drawableWidgets } from './drawable'
import { asJson, readJson } from './json'
import { studioKit } from './kit'
import type { Story } from './kit'
import { problemPlace } from './problemPlace'
import { quoteSample, sample, sampleStory } from './sample'
import { healthSentence, publishLibrary, serverHealth } from './server'

const status = ref('Asking the server…')
const published = ref('')

const studio = createStudio({ kit: studioKit, widgets: [quoteSample, sample], selectedId: sample.id })
provideStudio(studio)

// Only a widget without errors reaches the preview: a warning still draws as written.
const library = shallowRef(drawableWidgets(studioKit, studio.widgets, []))
watch(
  () => studio.widgets,
  (widgets) => (library.value = drawableWidgets(studioKit, widgets, library.value)),
)

const dataText = ref(asJson(sampleStory))
const dataRead = computed(() => readJson<Story>(dataText.value))
const data = ref(sampleStory)
watch(dataRead, (read) => read.value && (data.value = read.value))

const picked = computed(() => matchDefinition(data.value, library.value))

const narrowPreview = ref(false)
const previewScheme = ref<Scheme>('light')
const drawnVariant = ref('base')
const caption = computed(() => {
  if (!picked.value) return 'No widget’s match holds for this data'
  const drawnBy = `Drawn by “${picked.value.id}”`
  return drawnVariant.value === 'base' ? drawnBy : `${drawnBy}, as its “${drawnVariant.value}” variant`
})

const openWidget = (event: Event) => studio.select((event.target as HTMLSelectElement).value)

onMounted(async () => {
  status.value = healthSentence(await serverHealth())
})

async function publish() {
  const now = new Date()
  published.value = await publishLibrary(createPublication(studioKit, library.value, { publishedAt: now }), now)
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
        <div class="studio-preview-schemes" role="group" aria-label="Preview scheme">
          <button
            type="button"
            class="studio-preview-scheme studio-preview-light"
            :aria-pressed="previewScheme === 'light'"
            @click="previewScheme = 'light'"
          >
            Light
          </button>
          <button
            type="button"
            class="studio-preview-scheme studio-preview-dark"
            :aria-pressed="previewScheme === 'dark'"
            @click="previewScheme = 'dark'"
          >
            Dark
          </button>
        </div>
        <p class="studio-preview-picked">{{ caption }}</p>
        <StudioCanvas>
          <div class="studio-preview-frame" :class="{ 'studio-preview-frame-narrow': narrowPreview }">
            <Widget :kit="studioKit" :definitions="library" :data="data" :scheme="previewScheme" @variant="drawnVariant = $event" />
          </div>
        </StudioCanvas>
      </section>
      <section class="studio-editing" aria-label="Editing">
        <div class="studio-editing-bar">
          <select class="studio-widgets" aria-label="Widget" :value="studio.selectedId" @change="openWidget">
            <option v-for="widget in studio.widgets" :key="widget.id" :value="widget.id">{{ widget.name ?? widget.id }}</option>
          </select>
          <button type="button" class="studio-undo" :disabled="!studio.canUndo" @click="studio.undo">Undo</button>
          <button type="button" class="studio-redo" :disabled="!studio.canRedo" @click="studio.redo">Redo</button>
        </div>
        <PropsPanel />
        <section class="studio-problems" aria-label="Problems">
          <ul v-if="studio.issues.length" class="studio-problems-list">
            <li
              v-for="(problem, at) in studio.issues"
              :key="at"
              class="studio-problem"
              :class="problem.severity === 'warning' ? 'studio-problem-warning' : 'studio-problem-error'"
            >
              <span class="studio-problem-place">{{ problemPlace(problem) }}:</span> {{ problem.message }}
            </li>
          </ul>
          <p v-else class="studio-problems-none">No problems: it draws as written.</p>
          <p v-if="hasErrors(studio.issues)" class="studio-problems-kept">The preview keeps the last version without errors.</p>
        </section>
        <JsonPanel />
        <label class="studio-json-label" for="data-json"
          >Data: the story the kit's sources read, a link drawn for each of its related; a "quote" draws the quote widget</label
        >
        <textarea id="data-json" v-model="dataText" class="studio-json-text studio-json-data" spellcheck="false" />
        <p v-if="dataRead.problem" class="studio-json-problem">{{ dataRead.problem }}</p>
      </section>
    </div>
    <button class="studio-publish" type="button" @click="publish">Publish the library</button>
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

.studio-editing {
  display: grid;
  gap: 0.75rem;
  margin: 1.5rem 0;
}

.studio-editing-bar {
  display: flex;
  gap: 0.4rem;
}

.studio-widgets {
  margin-right: auto;
}

.studio-undo,
.studio-redo,
.studio-widgets {
  font: inherit;
  font-size: 0.8rem;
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

.studio-json-data {
  min-height: 6rem;
}

.studio-json-problem {
  margin: 0;
  color: #dc2626;
  font-size: 0.8rem;
}

.studio-problems {
  font-size: 0.8rem;
}

.studio-problems-list {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.studio-problem-error .studio-problem-place {
  color: #dc2626;
}

.studio-problem-warning .studio-problem-place {
  color: #b45309;
}

.studio-problem-place {
  font-weight: 600;
}

.studio-problems-none,
.studio-problems-kept {
  margin: 0.25rem 0 0;
  color: GrayText;
}

.studio-preview {
  margin: 1.5rem 0;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.studio-preview-widths,
.studio-preview-schemes {
  display: flex;
  gap: 0.4rem;
  margin: 0 0 0.75rem;
}

.studio-preview-width,
.studio-preview-scheme {
  font: inherit;
  font-size: 0.8rem;
  padding: 0.2rem 0.6rem;
}

.studio-preview-width[aria-pressed='true'],
.studio-preview-scheme[aria-pressed='true'] {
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
