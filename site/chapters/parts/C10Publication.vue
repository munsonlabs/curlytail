<script setup>
import { computed, onErrorCaptured, reactive, ref, shallowRef } from 'vue'
import { createLibraryLoader, Widget } from '@solutions/m10/packages/core/src/index.js'
import { createPretendServer, INDEX_URL, samples, storiesKit, withSmallHeadline } from '../../demo/c10Library.js'
import PhoneFrame from '../../components/PhoneFrame.vue'

/**
 * Chapter 10's live demo: the stories kit's widgets published with `createPublication`, then loaded by
 * `createLibraryLoader` from a pretend server, a widget only when a story on screen needs one.
 */
const server = createPretendServer()
const small = ref(false)
const index = shallowRef()
const library = shallowRef()
const shownFile = ref('index.json')
const previousNames = ref(new Set())
const onScreen = reactive(new Set(['rail-strike']))

function publish() {
  previousNames.value = new Set(Object.keys(server.state.files))
  index.value = server.publish(withSmallHeadline(small.value))
  library.value = createLibraryLoader(storiesKit, INDEX_URL, { fetch: server.fetch })
  for (const story of samples) if (onScreen.has(story.id)) library.value.loadFor(story)
}
publish()

function editAndPublish() {
  small.value = !small.value
  publish()
}

function toggleStory(story) {
  if (onScreen.has(story.id)) return onScreen.delete(story.id)
  onScreen.add(story.id)
  library.value.loadFor(story)
}

const files = computed(() =>
  Object.entries(server.state.files).map(([name, text]) => ({
    name,
    bytes: text.length,
    renamed: previousNames.value.size > 0 && !previousNames.value.has(name) && name !== 'index.json',
  })),
)
const shownText = computed(() => {
  const text = server.state.files[shownFile.value]
  return text === undefined ? '' : JSON.stringify(JSON.parse(text), null, 2)
})

const kit = computed(() => library.value.kit.value)
const definitions = computed(() => library.value.definitions.value)
const storiesOnScreen = computed(() => samples.filter((story) => onScreen.has(story.id)))
function waitingFor(story) {
  if (!library.value.index.value) return 'Reading the index…'
  return library.value.pick(story) ? 'Loading its widget…' : 'No widget matches it, so nothing is fetched.'
}

const saved = reactive(new Set())
const opened = ref('')
const context = {
  saved,
  viewArticle: (id) => (opened.value = samples.find((story) => story.id === id)?.title ?? ''),
  toggleSave: (id) => (saved.has(id) ? saved.delete(id) : saved.add(id)),
}

const failed = ref('')
onErrorCaptured((error) => {
  failed.value = error.message
  return false
})

const FROM = { server: 'from the server', cache: 'from the cache', missing: 'not there' }
</script>

<template>
  <section class="c10">
    <header class="c10-head">
      <span class="c10-badge">Live</span>
      <strong>Try it: publish, then load a widget at a time</strong>
      <button type="button" class="c10-button" @click="editAndPublish">
        {{ small ? 'Put the headline back' : 'Shrink the article card’s headline' }}, and publish again
      </button>
    </header>

    <div class="c10-body">
      <div class="c10-column">
        <h4 class="c10-title">What <code>createPublication</code> wrote</h4>
        <ul class="c10-files">
          <li v-for="file in files" :key="file.name">
            <button type="button" class="c10-file" :class="{ 'c10-file--on': shownFile === file.name }" @click="shownFile = file.name">
              <span class="c10-file-name">{{ file.name }}</span>
              <span v-if="file.renamed" class="c10-file-new">new name</span>
              <span class="c10-file-size">{{ file.bytes }} B</span>
            </button>
          </li>
        </ul>
        <pre class="c10-json">{{ shownText }}</pre>

        <h4 class="c10-title">What the feed fetched</h4>
        <ol class="c10-log">
          <li v-for="(entry, at) in server.state.log" :key="at" :class="entry.note ? 'c10-log-note' : `c10-log--${entry.from}`">
            <template v-if="entry.note">{{ entry.note }}</template>
            <template v-else>
              <code>{{ entry.name }}</code> <span>{{ FROM[entry.from] }}</span>
            </template>
          </li>
        </ol>
      </div>

      <div class="c10-column">
        <h4 class="c10-title">Stories on screen</h4>
        <div class="c10-stories">
          <label v-for="story in samples" :key="story.id" class="c10-story">
            <input type="checkbox" :checked="onScreen.has(story.id)" @change="toggleStory(story)" />
            <span>{{ story.title ?? story.quote }}</span>
            <small>{{ story.type }}</small>
          </label>
        </div>
        <PhoneFrame label="The feed">
          <p v-if="failed" class="c10-problem">It couldn’t draw: {{ failed }}</p>
          <div v-else class="c10-feed">
            <p v-if="opened" class="c10-opened">Opened “{{ opened }}”</p>
            <p v-if="!storiesOnScreen.length" class="c10-waiting">Tick a story to put it on screen.</p>
            <article v-for="(story, at) in storiesOnScreen" :key="story.id" class="c10-feed-story">
              <Widget :kit="kit" :definitions="definitions" :data="story" :index="at" :context="context">
                <template #fallback>
                  <p class="c10-waiting">{{ story.title ?? story.id }}: {{ waitingFor(story) }}</p>
                </template>
              </Widget>
            </article>
          </div>
        </PhoneFrame>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c10 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c10-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c10-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c10-button {
  margin-left: auto;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 8px;
  padding: 0.25rem 0.7rem;
  font-size: 0.8rem;
}
.c10-body {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 1.25rem;
  padding: 1rem;
}
.c10-column {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 0;
}
.c10-title {
  margin: 0.4rem 0 0;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.c10-files,
.c10-log {
  margin: 0;
  padding: 0;
  list-style: none;
}
.c10-file {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.3rem 0.6rem;
  border: 1px solid transparent;
  border-radius: 8px;
  background: none;
  color: var(--text);
  font-family: var(--mono);
  font-size: 0.78rem;
  text-align: left;
}
.c10-file--on {
  background: var(--surface-3);
  border-color: var(--border);
}
.c10-file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.c10-file-new {
  padding: 0 0.4rem;
  border-radius: 999px;
  background: var(--good-soft);
  color: var(--good);
  font-family: var(--font);
  font-size: 0.68rem;
  font-weight: 700;
}
.c10-file-size {
  margin-left: auto;
  color: var(--faint);
}
.c10-json {
  max-height: 260px;
  margin: 0;
  padding: 0.75rem 0.9rem;
  overflow: auto;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--code-bg);
  color: var(--code-text);
  font-family: var(--mono);
  font-size: 0.75rem;
  line-height: 1.55;
}
.c10-log {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  max-height: 220px;
  overflow: auto;
  font-size: 0.8rem;
}
.c10-log code {
  font-size: 0.75rem;
}
.c10-log span {
  color: var(--muted);
}
.c10-log--cache span {
  color: var(--good);
}
.c10-log--missing span {
  color: var(--warn);
}
.c10-log-note {
  margin-top: 0.4rem;
  color: var(--faint);
  font-style: italic;
}
.c10-stories {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}
.c10-story {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
}
.c10-story span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.c10-story small {
  color: var(--faint);
  font-family: var(--mono);
}
.c10-feed {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.c10-feed-story:empty {
  display: none;
}
.c10-waiting,
.c10-opened {
  margin: 0;
  color: #71717a;
  font-size: 0.8rem;
}
.c10-problem {
  color: #b91c1c;
  font-size: 0.85rem;
}
@media (max-width: 860px) {
  .c10-body {
    grid-template-columns: 1fr;
  }
}
</style>
