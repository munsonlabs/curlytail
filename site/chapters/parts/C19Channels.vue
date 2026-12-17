<script setup>
import { onMounted, ref, shallowRef } from 'vue'
import { createKit, createLibraryLoader, lightTheme, Widget } from '@solutions/m19/packages/core/src/index.js'
import { createPublication, FORMATS } from '@solutions/m19/packages/core/src/editing.js'
import { createHandler } from '@solutions/m19/packages/server/src/index.js'
import { memoryStorage } from '@solutions/m19/packages/server/test/memoryStorage.js'
import releases from '@solutions/m19/packages/modules/releases/src/server.js'

/**
 * Chapter 19's live part: milestone 19's real server in this page, over storage in memory, with the releases module.
 * Publish the card a few times, put one on Preview, make one live, then point Live back: what a reader loads follows
 * the channel, and no release's files are written again.
 */
const STUDIO = 'https://studio.example.com'
const CHANNELS = ['live', 'preview']

const storage = memoryStorage()
const handler = createHandler({ auth: () => true, modules: [releases] })
const kit = createKit({ themes: [lightTheme] })

const headline = ref('A wet weekend ahead')
const listed = ref([])
const channels = ref({})
const keys = ref([])
const drawn = shallowRef({})
const refusal = ref('')

async function send(method, path, body) {
  const init = { method, headers: { 'content-type': 'application/json' }, ...(body && { body: JSON.stringify(body) }) }
  const answer = await handler.fetch(new Request(`${STUDIO}${path}`, init), { storage })
  return { status: answer.status, json: await answer.json() }
}

const fetchFile = (url) => handler.fetch(new Request(url), { storage })

const cardOf = (title) => ({
  id: 'card',
  version: FORMATS.definition.write,
  root: {
    id: 'card',
    type: 'Card',
    children: [
      { id: 'kicker', type: 'Text', props: { text: 'Weather', variant: 'caption' } },
      { id: 'title', type: 'Text', props: { text: title, variant: 'title' } },
    ],
  },
})

// What a reader's app would draw from each channel: a loader of its own, as a page opened now would have.
async function readChannel(channel) {
  if (!channels.value[channel]) return undefined
  const file = channel === 'live' ? 'index.json' : 'index.preview.json'
  return createLibraryLoader(kit, `${STUDIO}/published/news/${file}`, { fetch: fetchFile }).load('card')
}

async function refresh() {
  const { json } = await send('GET', '/api/releases/news')
  listed.value = json.releases
  channels.value = json.channels
  keys.value = (await storage.list('published/news')).map((key) => key.slice('published/news/'.length))
  drawn.value = Object.fromEntries(await Promise.all(CHANNELS.map(async (channel) => [channel, await readChannel(channel)])))
}

async function publish() {
  const text = headline.value.trim()
  const answer = await send('POST', '/api/releases/news', { publication: createPublication(kit, [cardOf(text)]), note: text })
  refusal.value = answer.status === 201 ? '' : answer.json.error
  await refresh()
}

async function point(channel, release) {
  const answer = await send('POST', `/api/releases/news/channels/${channel}`, { release })
  refusal.value = answer.status === 200 ? '' : answer.json.error
  await refresh()
}

const onIt = (release) => CHANNELS.filter((channel) => channels.value[channel]?.release === release.number)

onMounted(async () => {
  await send('POST', '/api/libraries', { id: 'news', name: 'News' })
  await refresh()
})
</script>

<template>
  <section class="c19">
    <header class="c19-head">
      <span class="c19-badge">Live</span>
      <strong>Publish, then point</strong>
    </header>
    <div class="c19-body">
      <div class="c19-pane">
        <h4 class="c19-pane-title">The draft</h4>
        <input v-model="headline" class="c19-input" aria-label="The card’s headline" />
        <button type="button" class="c19-button c19-button--go" @click="publish">Publish</button>
        <h4 class="c19-pane-title">Releases</h4>
        <p v-if="!listed.length" class="c19-hint">None yet: publish the card.</p>
        <ol v-else class="c19-releases">
          <li v-for="release in listed" :key="release.number" class="c19-release">
            <span class="c19-number">{{ release.number }}</span>
            <span class="c19-note">{{ release.note }}</span>
            <span v-for="channel in onIt(release)" :key="channel" class="c19-on" :class="`c19-on--${channel}`">{{ channel }}</span>
            <span class="c19-actions">
              <button type="button" class="c19-button" @click="point('preview', release.number)">Preview</button>
              <button type="button" class="c19-button" @click="point('live', release.number)">Make live</button>
            </span>
          </li>
        </ol>
        <p v-if="refusal" class="c19-refusal">{{ refusal }}</p>
      </div>
      <div class="c19-pane">
        <div class="c19-readers">
          <div v-for="channel in CHANNELS" :key="channel" class="c19-reader">
            <h4 class="c19-pane-title">{{ channel === 'live' ? 'A reader, on Live' : 'You, on Preview' }}</h4>
            <div class="c19-screen">
              <Widget v-if="drawn[channel]" :kit="kit" :definition="drawn[channel]" :data="{}" />
              <p v-else class="c19-hint">Nothing on {{ channel }}.</p>
            </div>
          </div>
        </div>
        <h4 class="c19-pane-title">published/news/</h4>
        <ul class="c19-keys">
          <li v-for="key in keys" :key="key">
            <code :class="{ 'c19-key--channel': !key.startsWith('versions/') }">{{ key }}</code>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c19 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c19-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c19-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c19-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
}
.c19-pane {
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c19-pane-title {
  margin: 0.8rem 0 0.5rem;
  font-size: 0.85rem;
}
.c19-pane-title:first-child,
.c19-reader .c19-pane-title {
  margin-top: 0;
}
.c19-input {
  box-sizing: border-box;
  width: 100%;
  margin-bottom: 0.5rem;
  padding: 0.4rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
}
.c19-button {
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  border-radius: 8px;
  padding: 0.2rem 0.6rem;
  font-size: 0.75rem;
}
.c19-button--go {
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
  background: var(--accent-soft);
  border-color: var(--accent);
}
.c19-releases {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.c19-release {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
}
.c19-number {
  min-width: 1.4rem;
  font-weight: 700;
  color: var(--accent);
}
.c19-note {
  flex: 1;
  min-width: 6rem;
  overflow-wrap: anywhere;
}
.c19-on {
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
}
.c19-on--live {
  background: var(--accent);
  color: #fff;
}
.c19-on--preview {
  background: var(--accent-soft);
  color: var(--accent);
}
.c19-actions {
  display: flex;
  gap: 0.3rem;
}
.c19-readers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}
.c19-reader {
  min-width: 0;
}
.c19-screen {
  min-height: 5rem;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  color: #111;
}
.c19-keys {
  display: grid;
  gap: 0.2rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.72rem;
}
.c19-keys code {
  overflow-wrap: anywhere;
}
.c19-key--channel {
  color: var(--accent);
  font-weight: 700;
}
.c19-hint {
  margin: 0;
  font-size: 0.82rem;
  color: var(--muted);
}
.c19-refusal {
  margin: 0.6rem 0 0;
  font-size: 0.8rem;
  color: var(--warn);
}
@media (max-width: 640px) {
  .c19-body,
  .c19-readers {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
