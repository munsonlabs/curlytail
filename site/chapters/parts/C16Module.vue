<script setup>
import { computed, onMounted, ref } from 'vue'
import { createHandler } from '@solutions/m16/packages/server/src/index.js'
import { memoryStorage } from '@solutions/m16/packages/server/test/memoryStorage.js'
import notes from '@solutions/m16/packages/modules/notes/src/server.js'

/**
 * Chapter 16's live part: milestone 16's real server, in this page over storage in memory, with the notes module
 * mounted or not. Mounting one is a line in a list; the server names no module.
 */
const STUDIO = 'https://studio.example.com'
const NOTES = '/api/notes/news'

const storage = memoryStorage()
const mounted = ref(true)
const handler = computed(() => createHandler({ auth: () => true, modules: mounted.value ? [notes] : [] }))
const text = ref('Lead with the briefing.')
const log = ref([])
const keys = ref([])

async function send(method, path, body) {
  const init = { method, headers: { 'content-type': 'application/json' }, ...(body && { body: JSON.stringify(body) }) }
  const answer = await handler.value.fetch(new Request(`${STUDIO}${path}`, init), { storage })
  const json = await answer.json()
  log.value = [{ method, path, status: answer.status, json }, ...log.value].slice(0, 4)
  keys.value = await storage.list('')
  return { status: answer.status, json }
}

const save = () => send('PUT', NOTES, { text: text.value })

async function read() {
  const { status, json } = await send('GET', NOTES)
  if (status === 200) text.value = json.text
}

const moduleRoutes = computed(() => handler.value.routes().filter((route) => route.path.startsWith('/api/notes')))

onMounted(async () => {
  await send('POST', '/api/libraries', { id: 'news', name: 'News' })
  log.value = []
})
</script>

<template>
  <section class="c16">
    <header class="c16-head">
      <span class="c16-badge">Live</span>
      <strong>One module, mounted or not</strong>
      <label class="c16-mount">
        <input v-model="mounted" type="checkbox" />
        <code>modules: [notes]</code>
      </label>
    </header>
    <div class="c16-body">
      <div class="c16-pane">
        <h4 class="c16-pane-title">The notes page</h4>
        <textarea v-model="text" class="c16-text" rows="3" aria-label="The library’s notes" />
        <div class="c16-actions">
          <button type="button" class="c16-button c16-button--save" @click="save">Save</button>
          <button type="button" class="c16-button" @click="read">Reload</button>
        </div>
      </div>
      <div class="c16-pane">
        <h4 class="c16-pane-title">What the server answers of it</h4>
        <ul v-if="moduleRoutes.length" class="c16-list">
          <li v-for="route in moduleRoutes" :key="`${route.method} ${route.path}`">
            <code>{{ route.method }} {{ route.path }}</code>
          </li>
        </ul>
        <p v-else class="c16-hint">Nothing: no module is named notes.</p>
        <h4 class="c16-pane-title">What storage keeps</h4>
        <ul class="c16-list">
          <li v-for="key in keys" :key="key">
            <code>{{ key }}</code>
          </li>
        </ul>
      </div>
    </div>
    <div class="c16-log">
      <p v-if="!log.length" class="c16-hint">Save the notes, then untick the module and save again.</p>
      <ol v-else class="c16-requests">
        <li v-for="(each, at) in log" :key="log.length - at" class="c16-request">
          <code>{{ each.method }} {{ each.path }}</code>
          <span class="c16-status" :class="{ 'c16-status--no': each.status >= 400 }">{{ each.status }}</span>
          <code class="c16-answer">{{ JSON.stringify(each.json) }}</code>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.c16 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c16-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c16-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c16-mount {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-left: auto;
  font-size: 0.82rem;
}
.c16-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
}
.c16-pane {
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c16-pane-title {
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
}
.c16-pane-title + .c16-list + .c16-pane-title,
.c16-hint + .c16-pane-title {
  margin-top: 0.8rem;
}
.c16-text {
  box-sizing: border-box;
  width: 100%;
  padding: 0.4rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
}
.c16-actions {
  display: flex;
  gap: 0.4rem;
  margin-top: 0.6rem;
}
.c16-button {
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  border-radius: 8px;
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
}
.c16-button--save {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.c16-list {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.75rem;
}
.c16-list code {
  overflow-wrap: anywhere;
}
.c16-log {
  padding: 0 1rem 1rem;
}
.c16-hint {
  margin: 0;
  font-size: 0.82rem;
  color: var(--muted);
}
.c16-requests {
  display: grid;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.75rem;
}
.c16-request {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem;
  min-width: 0;
}
.c16-request code {
  overflow-wrap: anywhere;
}
.c16-status {
  font-weight: 700;
  color: var(--accent);
}
.c16-status--no {
  color: var(--warn);
}
.c16-answer {
  color: var(--muted);
}
@media (max-width: 640px) {
  .c16-body {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
