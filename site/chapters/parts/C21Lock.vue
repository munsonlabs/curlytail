<script setup>
import { ref } from 'vue'
import { basicAuth, createHandler } from '@solutions/m21/packages/server/src/index.js'
import { memoryStorage } from '@solutions/m21/packages/server/test/memoryStorage.js'

/**
 * Chapter 21's live part: milestone 21's handler in this page, locked with basicAuth, and a stand-in browser asking it.
 * Refused with `WWW-Authenticate: Basic`, the browser shows its own login box; signed in, it sends the password with
 * every request after, as a real one does. The password is made up for this page.
 */
const PASSWORD = 'curly-tails'
const storage = memoryStorage()
storage.write('published/news/index.json', '{"widgets":[]}')
const handle = createHandler({ auth: basicAuth((env) => env.STUDIO_PASSWORD) })
const host = { storage, env: { STUDIO_PASSWORD: PASSWORD }, page: () => new Response('The studio’s page: <div id="app"></div>') }

const ADDRESSES = [
  { path: '/', says: 'the studio' },
  { path: '/libraries/news', says: 'one of its pages' },
  { path: '/api/libraries', says: 'its API' },
  { path: '/published/news/index.json', says: 'what’s published' },
]

const remembered = ref(undefined)
const asking = ref(undefined)
const name = ref('editor')
const typed = ref('')
const exchanges = ref([])

const base64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)))

async function send(path, authorization) {
  const headers = authorization ? { authorization } : {}
  const answer = await handle(new Request(`https://studio.example.com${path}`, { headers }), host)
  const body = await answer.text()
  exchanges.value = [{ path, signedIn: !!authorization, status: answer.status, asksFor: answer.headers.get('www-authenticate'), body }, ...exchanges.value].slice(0, 6)
  return answer
}

async function open(path) {
  asking.value = undefined
  const answer = await send(path, remembered.value)
  if (answer.status === 401 && answer.headers.get('www-authenticate')?.startsWith('Basic')) asking.value = path
}

async function signIn() {
  const authorization = `Basic ${base64(`${name.value}:${typed.value}`)}`
  const path = asking.value
  asking.value = undefined
  const answer = await send(path, authorization)
  if (answer.ok) remembered.value = authorization
  else asking.value = path
}

function forget() {
  remembered.value = undefined
  asking.value = undefined
  typed.value = ''
}
</script>

<template>
  <section class="c21">
    <header class="c21-head">
      <span class="c21-badge">Live</span>
      <strong>The password lock</strong>
      <span class="c21-note">The handler you’ll build, in this page. Its password, made up for it: <code>{{ PASSWORD }}</code></span>
    </header>
    <div class="c21-body">
      <div class="c21-pane">
        <h4 class="c21-pane-title">A browser</h4>
        <div class="c21-addresses">
          <button v-for="each in ADDRESSES" :key="each.path" type="button" class="c21-address" @click="open(each.path)">
            <code>{{ each.path }}</code>
            <small>{{ each.says }}</small>
          </button>
        </div>
        <form v-if="asking" class="c21-box" @submit.prevent="signIn">
          <strong>Sign in to Curlytail studio</strong>
          <small>studio.example.com asks for a name and password</small>
          <label>Name <input v-model="name" class="c21-input" autocomplete="off" /></label>
          <label>Password <input v-model="typed" class="c21-input" type="password" autocomplete="off" /></label>
          <div class="c21-box-actions">
            <button type="button" class="c21-button c21-button--quiet" @click="asking = undefined">Cancel</button>
            <button type="submit" class="c21-button">Sign in</button>
          </div>
        </form>
        <p class="c21-hint">
          {{ remembered ? 'Signed in: the browser sends the password with every request now.' : 'Not signed in.' }}
          <button v-if="remembered" type="button" class="c21-link" @click="forget">Close the browser</button>
        </p>
      </div>
      <div class="c21-pane">
        <h4 class="c21-pane-title">What the handler answered</h4>
        <p v-if="!exchanges.length" class="c21-hint">Open an address.</p>
        <ol class="c21-exchanges">
          <li v-for="(each, at) in exchanges" :key="exchanges.length - at" class="c21-exchange">
            <code>GET {{ each.path }}</code>
            <small v-if="each.signedIn"> with Authorization: Basic …</small>
            <p :class="each.status < 400 ? 'c21-ok' : each.status === 404 ? 'c21-hint' : 'c21-refused'">
              {{ each.status }}<template v-if="each.asksFor"> · WWW-Authenticate: {{ each.asksFor }}</template>
            </p>
            <p class="c21-said">{{ each.body }}</p>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c21 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c21-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c21-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c21-note {
  font-size: 0.8rem;
  color: var(--muted);
}
.c21-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
}
.c21-pane {
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c21-pane-title {
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
}
.c21-addresses {
  display: grid;
  gap: 0.35rem;
}
.c21-address {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.35rem 0.55rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--text);
  text-align: left;
  font-size: 0.8rem;
}
.c21-address small {
  color: var(--muted);
}
.c21-box {
  display: grid;
  gap: 0.4rem;
  margin-top: 0.75rem;
  padding: 0.75rem;
  border: 1px solid var(--accent);
  border-radius: 10px;
  background: var(--surface-2);
  font-size: 0.82rem;
}
.c21-box small {
  color: var(--muted);
}
.c21-box label {
  display: grid;
  gap: 0.15rem;
}
.c21-input {
  box-sizing: border-box;
  width: 100%;
  padding: 0.3rem 0.45rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
}
.c21-box-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.4rem;
}
.c21-button {
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--accent);
  border-radius: 8px;
  background: var(--accent-soft);
  color: var(--text);
  font-size: 0.8rem;
}
.c21-button--quiet {
  border-color: var(--border);
  background: transparent;
}
.c21-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--accent);
  font-size: inherit;
  text-decoration: underline;
}
.c21-exchanges {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.c21-exchange {
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.78rem;
  overflow-wrap: anywhere;
}
.c21-exchange small {
  color: var(--muted);
}
.c21-exchange p {
  margin: 0.2rem 0 0;
}
.c21-ok {
  color: var(--accent);
  font-weight: 700;
}
.c21-refused {
  color: var(--warn);
  font-weight: 700;
}
.c21-said {
  color: var(--muted);
}
.c21-hint {
  margin: 0.6rem 0 0;
  font-size: 0.82rem;
  color: var(--muted);
}
@media (max-width: 640px) {
  .c21-body {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
