<script setup>
import { onMounted, reactive, ref } from 'vue'
import { createHandler } from '@solutions/m15/packages/server/src/index.js'
import { memoryStorage } from '@solutions/m15/packages/server/test/memoryStorage.js'

/**
 * Chapter 15's live part: milestone 15's real server, running in this page over storage in memory, and two tabs editing
 * one library. Each sends its saves with the revision it last read or saved, as the client does.
 */
const STUDIO = 'https://studio.example.com'
const DRAFTS = '/api/libraries/news/drafts'

const storage = memoryStorage()
const handler = createHandler({ auth: () => true })
const log = ref([])
const serverRevision = ref(0)

async function send(tab, method, path, body) {
  const init = { method, headers: { 'content-type': 'application/json' }, ...(body && { body: JSON.stringify(body) }) }
  const answer = await handler.fetch(new Request(`${STUDIO}${path}`, init), { storage })
  const json = await answer.json()
  log.value = [{ tab, method, path, sent: body, status: answer.status, json }, ...log.value].slice(0, 6)
  return { status: answer.status, json }
}

const headlineOf = (widgets) => widgets?.[0]?.root?.props?.title ?? ''
const card = (title) => [{ id: 'card', root: { id: 'root', type: 'Card', props: { title } } }]

const tabs = reactive([
  { name: 'Tab A', headline: '', revision: undefined, refused: '' },
  { name: 'Tab B', headline: '', revision: undefined, refused: '' },
])

async function reload(tab) {
  const { json } = await send(tab.name, 'GET', DRAFTS)
  Object.assign(tab, { headline: headlineOf(json.widgets), revision: json.revision, refused: '' })
}

async function save(tab) {
  const { status, json } = await send(tab.name, 'PUT', DRAFTS, { widgets: card(tab.headline), revision: tab.revision })
  if (status === 200) {
    Object.assign(tab, { revision: json.revision, refused: '' })
    serverRevision.value = json.revision
  } else tab.refused = json.error
}

onMounted(async () => {
  await send('Studio', 'POST', '/api/libraries', { id: 'news', name: 'News' })
  await send('Studio', 'PUT', DRAFTS, { widgets: card('Morning briefing') })
  serverRevision.value = 1
  for (const tab of tabs) await reload(tab)
  log.value = []
})

const shortly = (value) => (value === undefined ? '' : JSON.stringify(value).replace(/"root":\{.*?"props":/, '…').slice(0, 90))
</script>

<template>
  <section class="c15">
    <header class="c15-head">
      <span class="c15-badge">Live</span>
      <strong>Two tabs, one library</strong>
      <span class="c15-server">The server’s widgets are at revision <b>{{ serverRevision }}</b></span>
    </header>
    <div class="c15-tabs">
      <div v-for="tab in tabs" :key="tab.name" class="c15-tab">
        <h4 class="c15-tab-name">
          {{ tab.name }} <span>read at revision {{ tab.revision ?? '…' }}</span>
        </h4>
        <label class="c15-field">
          <span>The card’s headline</span>
          <input v-model="tab.headline" type="text" />
        </label>
        <div class="c15-actions">
          <button type="button" class="c15-button c15-button--save" @click="save(tab)">Save</button>
          <button type="button" class="c15-button" @click="reload(tab)">Reload</button>
        </div>
        <p v-if="tab.refused" class="c15-refused" role="alert">409: {{ tab.refused }}</p>
      </div>
    </div>
    <div class="c15-log">
      <p v-if="!log.length" class="c15-hint">Change the headline in one tab and save, then in the other.</p>
      <ol v-else class="c15-requests">
        <li v-for="(each, at) in log" :key="log.length - at" class="c15-request">
          <span class="c15-who">{{ each.tab }}</span>
          <code>{{ each.method }} {{ each.path }} {{ shortly(each.sent) }}</code>
          <span class="c15-status" :class="{ 'c15-status--no': each.status >= 400 }">{{ each.status }}</span>
          <code class="c15-answer">{{ shortly(each.json) }}</code>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.c15 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c15-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c15-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c15-server {
  margin-left: auto;
  font-size: 0.82rem;
  color: var(--muted);
}
.c15-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
}
.c15-tab {
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c15-tab-name {
  margin: 0 0 0.6rem;
  font-size: 0.85rem;
}
.c15-tab-name span {
  font-weight: 400;
  color: var(--muted);
  font-size: 0.78rem;
}
.c15-field {
  display: grid;
  gap: 0.25rem;
  font-size: 0.78rem;
  color: var(--muted);
}
.c15-field input {
  width: 100%;
  padding: 0.35rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
}
.c15-actions {
  display: flex;
  gap: 0.4rem;
  margin-top: 0.6rem;
}
.c15-button {
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  border-radius: 8px;
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
}
.c15-button--save {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.c15-refused {
  margin: 0.6rem 0 0;
  font-size: 0.8rem;
  color: var(--warn);
}
.c15-log {
  padding: 0 1rem 1rem;
}
.c15-hint {
  margin: 0;
  font-size: 0.82rem;
  color: var(--muted);
}
.c15-requests {
  display: grid;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.75rem;
}
.c15-request {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem;
  min-width: 0;
}
.c15-request code {
  overflow-wrap: anywhere;
}
.c15-who {
  font-weight: 600;
}
.c15-status {
  font-weight: 700;
  color: var(--accent);
}
.c15-status--no {
  color: var(--warn);
}
.c15-answer {
  color: var(--muted);
}
@media (max-width: 640px) {
  .c15-tabs {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
