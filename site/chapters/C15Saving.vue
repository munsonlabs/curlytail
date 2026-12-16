<script setup>
import { solutionFile } from '../files.js'
import Callout from '../components/Callout.vue'
import CheckYourself from '../components/CheckYourself.vue'
import CodeBlock from '../components/CodeBlock.vue'
import CompareReal from '../components/CompareReal.vue'
import FileTree from '../components/FileTree.vue'
import FinishLine from '../components/FinishLine.vue'
import SolutionPeek from '../components/SolutionPeek.vue'
import Step from '../components/Step.vue'
import YourTurn from '../components/YourTurn.vue'
import C15TwoTabs from './parts/C15TwoTabs.vue'
import { SERVER_ROUTES } from '@solutions/m15/packages/sdk/src/api/index.js'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 15's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(15, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/
  packages/
    sdk/src/                      @curlytail/sdk: what the server and its client share
      api/                        ./api: every path, once (PATHS), and the routes as data
      server/                     ./server: ServerError, bodyOf, knownLibrary
      client/                     ./client: createClient, the server as functions
      login/                      ./login: serverHeaders, a script's token
    server/src/
      storage/                    the keys every Storage takes, and a folder it can't climb out of
      store/                      createStore: libraries, drafts, history, trash, images
      auth/                       bearerToken, and what every lock shares
      routes/                     what each route answers, over the store
      node/fileStorage.ts         the six functions, on disk
    server/test/memoryStorage.ts  the six functions, in a Map: the tests' storage`

const storageShape = `// What a host gives the server to keep everything in: six functions, every one async.
interface Storage {
  read(key: string): Promise<string | undefined>        // undefined: nothing there
  readBytes(key: string): Promise<Uint8Array | undefined>
  write(key: string, text: string): Promise<void>
  writeBytes(key: string, bytes: Uint8Array, type?: string): Promise<void>
  list(folder: string): Promise<string[]>                // every key under it, however deep, in order; '' for all
  remove(key: string): Promise<void>                     // a key, or a folder and everything under it
}`
const keys = lines('packages/server/src/storage/keys.ts')
const fileStorage = lines('packages/server/src/node/fileStorage.ts')
const memoryStorage = lines('packages/server/test/memoryStorage.ts')
const folder = lines('packages/server/src/storage/folder.ts')
const contractTest = `// packages/server/test/storage.spec.ts: one contract, run against every storage
describe.each([
  ['memory, as the tests keep it', () => memoryStorage()],
  ['files in a folder', () => fileStorage(aFolder())],
  ['a folder of other storage', () => within(fileStorage(aFolder()), 'kept')],
  ['an R2 bucket, two keys to a page', () => r2Storage(fakeR2Bucket({ pageSize: 2 }))],
  ['anything that speaks S3, two keys to a page', () => inS3({ pageSize: 2 })],
])('storage in %s', (_, make) => {
  it('reads a key with nothing there as nothing, a folder’s too', async () => { /* … */ })
  it('lists every key under a folder, however deep, in order, and none beside it', async () => { /* … */ })
})`

const sdkPackage = lines('packages/sdk/package.json')
const api = lines('packages/sdk/src/api/api.ts')
const routesData = lines('packages/sdk/src/api/routes.ts', 1, 15)
const serverError = lines('packages/sdk/src/server/serverError.ts')
const bodyOf = lines('packages/sdk/src/server/bodyOf.ts')
const library = lines('packages/sdk/src/server/library.ts')
const serverIndex = lines('packages/server/src/index.ts')
const studioConfig = `// apps/studio/vite.config.ts: the server loaded by the dev server, which reads every package from source.
function studioServer(folder: string): Plugin {
  return {
    name: 'studio:server',
    apply: 'serve',
    async configureServer(server) {
      const { curlytailServer } = await server.ssrLoadModule('@curlytail/server/node')
      curlytailServer({ folder }).configureServer(server)
    },
  }
}`

const places = lines('packages/server/src/store/places.ts')
const json = lines('packages/server/src/store/json.ts')
const changeQueue = lines('packages/server/src/store/changeQueue.ts')
const libraries = lines('packages/server/src/store/libraries.ts')
const store = lines('packages/server/src/store/index.ts')
const layout = `libraries.json                    every library: its id, its name, when it was made
libraries/<id>/                   drafts.json, layouts.json, theme.json, images.json
libraries/<id>/revisions.json     { drafts, theme, layouts }: how many times each has been saved
libraries/<id>/history/           index.json, its snapshots newest first, and <snapshot>.json each
published/<id>/                   what apps load: what the studio publishes, and images/
trash/<id>/                       a library deleted in the last 30 days, and about.json`

const drafting = lines('packages/server/src/store/drafting.ts')
const history = lines('packages/server/src/store/history.ts')

const trash = lines('packages/server/src/store/trash.ts')

const uploads = lines('packages/server/src/store/uploads.ts')
const images = lines('packages/server/src/store/images.ts')
const uploaded = lines('packages/server/src/routes/uploaded.ts')

const setting = lines('packages/server/src/auth/setting.ts')
const sameToken = lines('packages/server/src/auth/sameToken.ts')
const bearerToken = lines('packages/server/src/auth/bearerToken.ts')
const refused = lines('packages/server/src/answers.ts', 5, 16)
const authShape = `// Every lock, one shape: (request, env) → whether it's let in, and what a refused request is asked for, if anything.
bearerToken('…')           // asksFor 'Bearer realm=…': refused, 401
localOnly                  // nothing to ask for: refused, 403
(request) => request.headers.get('x-editor') === 'yes'   // the tests' own: a lock is only a function`
const serverHeaders = lines('packages/sdk/src/login/serverHeaders.ts')
const scriptLogin = `# a script's token in its environment, never in its arguments
CURLYTAIL_TOKEN=… node publish.js`

const router = lines('packages/server/src/router.ts')
const draftingRoutes = lines('packages/server/src/routes/drafting.ts')
const libraryRoutes = lines('packages/server/src/routes/libraries.ts')
const handler = lines('packages/server/src/handler.ts')

const requests = lines('packages/sdk/src/client/requests.ts')
const revisions = lines('packages/sdk/src/client/revisions.ts')
const client = lines('packages/sdk/src/client/client.ts')
const editing = lines('packages/core/src/editing.ts', 11, 12)
const usingIt = `import { createClient } from '@curlytail/sdk/client'
import { serverHeaders } from '@curlytail/sdk/login'

const studio = createClient({ base: 'https://studio.example.com', headers: serverHeaders() })
await studio.createLibrary('news', 'News')
const widgets = await studio.drafts('news')         // read at revision 0
await studio.saveDrafts('news', [...widgets, card])  // sent with 0, answers 1
try {
  await studio.saveDrafts('news', changed)           // someone saved since: refused
} catch (error) {
  error.status   // 409
  error.message  // "Someone changed this library's widgets since you opened it: …"
}`

const run = `npm run app local -- --solution
curl -X POST -H 'content-type: application/json' -d '{"id":"news"}' http://localhost:5310/api/libraries
curl http://localhost:5310/api/libraries/news/drafts     # {"widgets":[],"revision":0}`

const files = [
  { path: 'packages/sdk/package.json', change: 'new', note: '@curlytail/sdk, four entries' },
  { path: 'packages/sdk/src/api/index.ts', change: 'new', note: './api' },
  { path: 'packages/sdk/src/api/api.ts', change: 'new', note: 'PATHS, fill, apiPaths' },
  { path: 'packages/sdk/src/api/routes.ts', change: 'new', note: 'SERVER_ROUTES' },
  { path: 'packages/sdk/src/server/index.ts', change: 'new', note: './server' },
  { path: 'packages/sdk/src/server/serverError.ts', change: 'new', note: 'moved from the server' },
  { path: 'packages/sdk/src/server/bodyOf.ts', change: 'new' },
  { path: 'packages/sdk/src/server/library.ts', change: 'new', note: 'knownLibrary' },
  { path: 'packages/sdk/src/client/index.ts', change: 'new', note: './client' },
  { path: 'packages/sdk/src/client/requests.ts', change: 'new' },
  { path: 'packages/sdk/src/client/revisions.ts', change: 'new' },
  { path: 'packages/sdk/src/client/client.ts', change: 'new', note: 'createClient' },
  { path: 'packages/sdk/src/login/index.ts', change: 'new', note: './login' },
  { path: 'packages/sdk/src/login/serverHeaders.ts', change: 'new' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'upgradeDefinition' },
  { path: 'packages/server/package.json', change: 'edit', note: 'depends on the sdk' },
  { path: 'packages/server/src/index.ts', change: 'edit', note: 'bearerToken, inFolder' },
  { path: 'packages/server/src/storage/keys.ts', change: 'new' },
  { path: 'packages/server/src/storage/folder.ts', change: 'new', note: 'within, inFolder' },
  { path: 'packages/server/src/node/fileStorage.ts', change: 'edit', note: 'six functions' },
  { path: 'packages/server/test/memoryStorage.ts', change: 'new' },
  { path: 'packages/server/src/store/index.ts', change: 'new', note: 'createStore' },
  { path: 'packages/server/src/store/changeQueue.ts', change: 'new' },
  { path: 'packages/server/src/store/json.ts', change: 'new' },
  { path: 'packages/server/src/store/places.ts', change: 'new' },
  { path: 'packages/server/src/store/libraries.ts', change: 'new' },
  { path: 'packages/server/src/store/drafting.ts', change: 'new', note: 'revisions, the 409' },
  { path: 'packages/server/src/store/history.ts', change: 'new', note: 'snapshots' },
  { path: 'packages/server/src/store/trash.ts', change: 'new' },
  { path: 'packages/server/src/store/uploads.ts', change: 'new', note: 'acceptUpload' },
  { path: 'packages/server/src/store/images.ts', change: 'new' },
  { path: 'packages/server/src/auth/setting.ts', change: 'new' },
  { path: 'packages/server/src/auth/sameToken.ts', change: 'new' },
  { path: 'packages/server/src/auth/bearerToken.ts', change: 'new' },
  { path: 'packages/server/src/answers.ts', change: 'edit', note: 'refused, sayJson' },
  { path: 'packages/server/src/paths.ts', change: 'edit', note: 'from the sdk' },
  { path: 'packages/server/src/router.ts', change: 'edit', note: ':name, post, delete' },
  { path: 'packages/server/src/handler.ts', change: 'edit', note: 'a store per Storage, auth(request, env)' },
  { path: 'packages/server/src/routes/libraries.ts', change: 'new' },
  { path: 'packages/server/src/routes/drafting.ts', change: 'new' },
  { path: 'packages/server/src/routes/history.ts', change: 'new' },
  { path: 'packages/server/src/routes/images.ts', change: 'new' },
  { path: 'packages/server/src/routes/uploaded.ts', change: 'new' },
  { path: 'packages/server/src/routes/published.ts', change: 'edit', note: 'PATHS, undefined' },
  { path: 'packages/server/src/routes/health.ts', change: 'edit', note: 'reads libraries.json' },
  { path: 'apps/studio/vite.config.ts', change: 'edit', note: 'the server through the dev server' },
]

const tasks = [
  {
    id: 'saving-storage',
    text: 'Give the server its <code>Storage</code>: <code>keys.ts</code>, <code>within</code> and <code>inFolder</code>, <code>fileStorage</code> with all six functions, and a <code>memoryStorage</code> in <code>test/</code>. Run one contract test against each.',
    hint: 'Chapter 13’s tests read a missing file as <code>null</code> until you add <code>storage/</code>, then as <code>undefined</code>: they follow the shape your tree keeps.',
  },
  {
    id: 'saving-sdk',
    text: 'Make <code>packages/sdk</code> with <code>./api</code> (<code>PATHS</code>, <code>fill</code>, <code>apiPaths</code>, <code>SERVER_ROUTES</code>) and <code>./server</code> (<code>ServerError</code>, moved, <code>bodyOf</code>, <code>knownLibrary</code>). The server imports them by name.',
    hint: 'Your studio’s <code>vite.config.ts</code> can’t import the server by path any more: the server imports the sdk, which Node can’t read from source. Load it through the dev server.',
  },
  { id: 'saving-store', text: 'Write <code>store/</code>: <code>places</code>, <code>json</code>, <code>changeQueue</code>, <code>libraries</code> and <code>createStore</code>, every change through the queue.' },
  { id: 'saving-drafting', text: 'Add revisions and the 409 (<code>drafting.ts</code>), snapshots (<code>history.ts</code>) and the trash (<code>trash.ts</code>).' },
  { id: 'saving-uploads', text: 'Accept an image: checked by its ending, its size and its first bytes, kept under its fingerprint, served at <code>/published/&lt;library&gt;/images/</code>.' },
  {
    id: 'saving-locks',
    text: 'Give every lock one shape: <code>bearerToken</code> over <code>sameToken</code>, <code>asksFor</code> making a refusal 401, and a POST that isn’t JSON refused. Add <code>./login</code>’s <code>serverHeaders</code>.',
  },
  { id: 'saving-routes', text: 'Register the routes from <code>PATHS</code>, and hold them to <code>SERVER_ROUTES</code> with a test.' },
  { id: 'saving-client', text: 'Write <code>./client</code>: <code>createClient</code>, its requests and revisions. Run <code>npm run check 15</code>.' },
]

const compareStorage = [
  {
    path: 'storage/folder.js',
    adds: [
      'The same <code>within</code> and <code>inFolder</code>, and a <code>lock</code> passed through, for storage that can hold one across Workers.',
      'Your repo’s goes further: it checks every key, so <code>..</code> can’t climb out of the folder (the prototype’s joined whatever it was given), and <code>list(\'\')</code> lists the whole folder rather than <code>prefix/</code>.',
    ],
  },
  {
    path: 'storage/file.js',
    adds: [
      'The same six functions on disk. Your repo’s reads a folder read as a file, or a file as a folder, as nothing, as a bucket does, where the prototype threw: every Storage answers a missing read the same way.',
    ],
  },
  {
    path: 'storage/s3.js',
    adds: [
      '<code>s3Storage</code>, for anything that speaks S3: AWS, R2 from anywhere, MinIO. Each request is signed (with <code>aws4fetch</code> in your repo), a listing read page by page, and what S3 refuses said in a sentence.',
    ],
  },
  {
    path: 'store/index.js',
    adds: [
      'Fonts and their stylesheet, icons, samples, preview files and the studio’s settings beside what you built, and a store each module sees scoped to its own folders.',
      'A queue that also takes a lock in storage that has one, so changes take turns across Workers. Hosts made the store; your repo’s handler keeps one for each Storage, so no host can make one per request and lose the queue.',
    ],
  },
  {
    path: 'store/drafting.js',
    adds: [
      'The same revisions and snapshots. A snapshot’s id was the time it was taken, so a save and a restore in one millisecond shared one; your repo’s is always after the newest’s.',
    ],
  },
  {
    path: 'store/trash.js',
    adds: [
      'The same 30 days. It moved each folder in turn, removing one before copying the next, so a move cut short could lose a library; your repo’s copies everything, then takes it off the list, and only then removes.',
    ],
  },
  { path: 'store/uploads.js', adds: ['The same three checks, for fonts too, whose faces make <code>fonts.css</code>, made again with every change.'] },
  {
    path: 'auth.js',
    adds: [
      '<code>basicAuth</code> beside <code>bearerToken</code>, for the browser’s own login box. Its <code>sameToken</code> compared the bytes themselves, so how long a refusal took said how long the token was; your repo’s compares digests, always the same length.',
    ],
  },
  {
    path: 'locks.js',
    adds: [
      'Gates: a second shape for a lock, answering a <code>Response</code> or nothing, beside the auth functions’ boolean. Your repo has one shape, a boolean and <code>asksFor</code>, and the handler alone decides between 401 and 403.',
    ],
  },
]

const compareClient = [
  {
    path: 'client/requests.js',
    adds: [
      'A read on its way shared, so a page asking twice as it opens sends once, and a change on its way joined, so a button pressed twice makes one change; a request answered with bytes; one read as it comes.',
    ],
  },
  {
    path: 'client/draftingClient.js',
    adds: ['Everything else a library keeps: layouts, look, icons, samples, preview files, history, images and fonts, each a function.'],
  },
  { path: 'api/routes.js', adds: ['Every route, with a body to send for each: what a page listing the API draws, and what a test holds the handler to.'] },
]

const questions = [
  {
    q: 'Why is a Storage only six functions?',
    a: 'Every host must give one: a folder on disk, an R2 bucket, anything that speaks S3, a Map in a test. The fewer it has, the easier each is to write and to trust, and one contract test can run against them all. Everything clever (JSON, revisions, the trash) is the store’s, written once over any of them.',
  },
  {
    q: 'Why must storage in a folder never reach outside it, even by <code>..</code>?',
    a: 'A preview’s studio shares a bucket with the real one, in <code>studios/&lt;folder&gt;/</code>. A key with <code>..</code> in it would read or overwrite the real studio’s libraries. A key is checked, every name in it, before it’s joined to the folder, so no key can name anything outside.',
  },
  {
    q: 'Why one contract test, run against each storage, rather than a test file each?',
    a: 'The store relies on the contract, not on any one storage: if one reads a missing key as <code>null</code>, or lists a folder unsorted, the store breaks only there. One test, run against each, says they all keep the same promises; a new storage is one line in the list.',
  },
  {
    q: 'Why a queue, when JavaScript runs one thing at a time?',
    a: 'It runs one thing at a time until an <code>await</code>. Making a library reads <code>libraries.json</code>, waits for it, then writes it with one more. Two at once both read the list before either writes, and the second write loses the first’s library. The queue makes each change wait until the one before has written.',
  },
  {
    q: 'Why refuse a stale save rather than merge it?',
    a: 'A widget is a tree, and two people’s changes to it can contradict each other in ways no merge can tell. A refusal loses nothing: the server keeps the other person’s work, and the editor keeps yours on screen, with a sentence saying to reload. A merge that guessed wrong would lose work silently.',
  },
  {
    q: 'Why snapshot the drafts, the look and the layouts together?',
    a: 'They’re edited together: a widget reads tokens the look sets, and a layout places widgets. Going back to an hour ago should bring all three back as they were then, not a widget beside a look from now.',
  },
  {
    q: 'Why does the trash expire what’s old when it’s read, rather than on a timer?',
    a: 'A server on a Worker has no process that lasts to run a timer, and needs no scheduled job to set up. What’s older than 30 days only matters when someone looks at the trash or adds to it, so that’s when it goes.',
  },
  {
    q: 'Why does deleting a library move <code>published/</code> too?',
    a: 'Apps load it from there. A deleted library left published would still be drawn by every app; restored, it should be drawn again as it was. Both go and come back together.',
  },
  {
    q: 'Why check an upload’s first bytes, when its ending says what it is?',
    a: 'A name can say anything. A file called <code>logo.png</code> may be a script, and a browser may run what it sniffs. The bytes say what it really is: a PNG starts <code>89 50 4E 47</code>.',
  },
  {
    q: 'Why does a fingerprint in a file’s name let it be cached for good?',
    a: 'The name changes whenever the bytes do, so whatever is at a name never changes. An app can keep it forever; a new image is a new name, never a stale copy.',
  },
  {
    q: 'Why compare tokens as digests?',
    a: 'Comparing two strings stops at the first byte that differs, so a wrong token’s refusal takes longer the more of it is right, and an attacker can time it, byte by byte. Digests are always the same length, and every byte of both is compared, whatever was sent.',
  },
  {
    q: 'Why does a lock have one shape, and say what it asks for?',
    a: 'So the handler can treat every lock alike: a function from the request (and the host’s <code>env</code>) to yes or no. Whether a refusal is 401 or 403 is the same decision for each: a lock that can ask for a token or a password says so, and its refusal asks; one that can’t (Access in front, localhost) is refused.',
  },
  {
    q: 'Why read a script’s token from its environment, never its arguments?',
    a: 'Arguments are seen: in the shell’s history, in the list of running processes. An environment variable is the script’s own.',
  },
  {
    q: 'Why do the paths and <code>ServerError</code> live in the sdk, not in the server?',
    a: 'The client needs them too, and the client runs in a studio’s page, which must never import the server. Written once in a package both import, a path can’t drift between the side that answers it and the side that asks; and the client throws the very error the server threw, with its sentence.',
  },
  {
    q: 'Why does the client bring drafts up as they’re read, rather than the server once?',
    a: 'The server stores what it was sent, and never needs to know what a widget is. The client is where the drafts are edited, by a Curlytail that knows its format steps: it brings each up as it reads it, as every other reader does, and saves it current.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Chapter 14’s studio publishes, and that’s all its server keeps. Reload it and every widget you made is gone: drafts
      live in the page. Two people editing one library would write over each other’s work, a deleted library would be gone
      for good, and anyone who could reach the server could write to it.
    </p>
  </Callout>

  <p>
    This chapter gives the studio somewhere to keep its work. <strong>Storage</strong>: six functions any host can give,
    on disk, in a bucket, in memory. <strong>A store</strong> over it: libraries and what each keeps, every change taking
    its turn, each save checked against the revision it was made from, a history to go back to, and a trash.
    <strong>Locks</strong> of one shape, and <strong>a client</strong>: the server as plain functions, its paths and
    its errors shared with the server through a new package, <code>@curlytail/sdk</code>.
  </p>

  <C15TwoTabs />

  <h2>Build it</h2>

  <Step :n="1" title="The new folders">
    <p>
      The server grows a store, its storage, its locks and its routes. And a new package, the sdk, holds what both sides
      of the wire need: the paths, the errors, and the client that asks for them.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="Storage: six functions">
    <p>
      Chapter 14’s storage could <code>read</code> and <code>write</code> text. A studio keeps more: images and fonts,
      which are bytes; folders it must list and remove. Give every storage the same six functions:
    </p>
    <CodeBlock :code="storageShape" lang="ts" file="the contract" :numbers="false" />
    <p>
      A key is a path of names, <code>libraries/news/drafts.json</code>. A folder is just a key with others under it.
      Every storage checks a key the same way, before it touches anything:
    </p>
    <CodeBlock :code="keys" file="packages/server/src/storage/keys.ts" />
    <p>On disk, a key is a file under the storage’s folder:</p>
    <CodeBlock :code="fileStorage" file="packages/server/src/node/fileStorage.ts" />
    <ul>
      <li>
        Nothing there is <code>undefined</code>, whatever the disk says: no file, a folder where a file was asked for, a
        file where a folder was. A bucket has no folders, so it can’t tell these apart; every storage answers alike.
      </li>
      <li><code>list</code> walks the folder, and answers keys, not paths, sorted: the same order from any storage.</li>
      <li><code>remove</code> takes a folder with everything in it, and a key that isn’t there is no mistake.</li>
    </ul>
    <p>The tests keep theirs in a Map, under the same contract:</p>
    <CodeBlock :code="memoryStorage" file="packages/server/test/memoryStorage.ts" />
    <p>
      And a storage seen from inside a folder of another: a preview’s studio keeps to <code>studios/&lt;folder&gt;/</code>
      of the real one’s bucket.
    </p>
    <CodeBlock :code="folder" file="packages/server/src/storage/folder.ts" />
    <Callout kind="why">
      <p>
        <code>within</code> checks every key before joining it to the folder. Unchecked,
        <code>preview.read('../../libraries.json')</code> would read the real studio’s libraries, and a write would
        overwrite them. <code>list('')</code> is the whole folder, so whatever runs inside it can’t tell it isn’t the top.
      </p>
    </Callout>
    <p>
      Deployed, the storage is a bucket: <code>r2Storage</code>, R2 bound to a Worker, and <code>s3Storage</code>, for
      anything that speaks S3. Each signs its requests, reads a listing a page at a time, and keeps a file as its own
      type. Your repo has both. You won’t write them here, but one test says they keep the same promises:
    </p>
    <CodeBlock :code="contractTest" lang="ts" file="packages/server/test/storage.spec.ts" :numbers="false" />
    <Callout kind="tip">
      <p>
        The fakes list two keys to a page, so a listing that forgot the next page fails at once, without a thousand keys
        in a test.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="The sdk: what both sides share">
    <p>
      Soon the studio’s page will ask the server for <code>/api/libraries/news/drafts</code>, and the server will answer
      it. Written twice, as a string on each side, a path drifts. Write each once, in a package both import:
    </p>
    <CodeBlock :code="sdkPackage" lang="json" file="packages/sdk/package.json" />
    <CodeBlock :code="api" file="packages/sdk/src/api/api.ts" />
    <p>
      <code>:library</code> is a part of the path. The server matches it; the client fills it, encoded, with
      <code>fill</code>. And the routes themselves, as data, so a page can list the API and a test can hold the server to
      it:
    </p>
    <CodeBlock :code="routesData" file="packages/sdk/src/api/routes.ts" />
    <p>
      <code>./server</code> is for answering a request. <code>ServerError</code> moves here, so the client can throw the
      very error the server did, and two helpers every route about a library needs:
    </p>
    <CodeBlock :code="serverError" file="packages/sdk/src/server/serverError.ts" />
    <CodeBlock :code="bodyOf" file="packages/sdk/src/server/bodyOf.ts" />
    <CodeBlock :code="library" file="packages/sdk/src/server/library.ts" />
    <CodeBlock :code="serverIndex" file="packages/server/src/index.ts" />
    <Callout kind="why">
      <p>
        The sdk imports nothing of the server, and nothing at all but core. The client runs in the studio’s page; if the
        paths lived in the server, the page would bundle the server to know them.
      </p>
    </Callout>
    <Callout kind="tip">
      <p>
        Chapter 14’s studio imported the server in its <code>vite.config.ts</code> by path. Now the server imports
        <code>@curlytail/sdk</code>, and Node, reading the config, can’t find that from source. Your repo has the dev
        server load it instead, as it loads the page’s packages:
      </p>
      <CodeBlock :code="studioConfig" lang="ts" file="apps/studio/vite.config.ts" :numbers="false" />
    </Callout>
  </Step>

  <Step :n="4" title="The store">
    <p>Everything the server keeps is a JSON file, laid out in one place:</p>
    <CodeBlock :code="layout" lang="sh" file="the store’s layout" :numbers="false" />
    <CodeBlock :code="places" file="packages/server/src/store/places.ts" />
    <p>A file that’s missing, or broken, is read as what it would be empty: an empty list, an empty look.</p>
    <CodeBlock :code="json" file="packages/server/src/store/json.ts" />
    <p>
      Now the trap. Making a library reads <code>libraries.json</code>, waits, and writes it back with one more. Two made
      at once both read the list before either writes it, and the second write loses the first’s library. So every change
      waits its turn:
    </p>
    <CodeBlock :code="changeQueue" file="packages/server/src/store/changeQueue.ts" />
    <ul>
      <li><code>last</code> is the change before; the next starts once it has finished.</li>
      <li>
        A change that fails rejects for its caller, but <code>last</code> takes the failure, so the next still runs.
      </li>
      <li>Reads don’t queue: reading never writes over anything.</li>
    </ul>
    <CodeBlock :code="libraries" file="packages/server/src/store/libraries.ts" />
    <CodeBlock :code="store" file="packages/server/src/store/index.ts" />
    <Callout kind="why">
      <p>
        A library is a folder: <code>libraries/news/</code>. Deleting it, moving it to the trash, bringing it back, is one
        folder, whatever it keeps, now or after a module adds its own files there.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="Drafting, and history">
    <p>
      Two people open the same library. One saves; the other, still looking at the old widgets, saves too, and writes over
      the first’s work. Neither knows. So each kind a library edits, its widgets, its look and its layouts, has a
      <strong>revision</strong>: how many times it’s been saved. A save says the revision it was made from, and one made
      from an older one is refused:
    </p>
    <CodeBlock :code="drafting" file="packages/server/src/store/drafting.ts" />
    <ul>
      <li>A save from the revision the server has answers the next; one from any other, a 409 and a sentence to show.</li>
      <li>A save without one, a script’s, say, is saved whatever: it’s read nothing to be stale against.</li>
      <li>Each kind has its own revision, so saving the look never makes your widgets stale.</li>
    </ul>
    <p>
      Every save also snapshots all three, so a library can go back. A snapshot a keystroke would bury an hour ago under
      hundreds, so saves within five minutes of the newest update it, and a library keeps its newest 50:
    </p>
    <CodeBlock :code="history" file="packages/server/src/store/history.ts" />
    <Callout kind="why" title="Why a restore is a snapshot of its own">
      <p>
        Restoring writes an old snapshot over what’s there. If that were simply gone, a restore you regretted couldn’t be
        undone. But every save keeps the newest snapshot up to date, so what the restore replaced is already one; the
        restore adds another after it, saying which it went back to. Go back to it, and you’ve undone the restore.
      </p>
    </Callout>
    <p>The tabs at the top of this page run this very code. Save in one, then in the other.</p>
  </Step>

  <Step :n="6" title="The trash">
    <p>
      Deleting a library is one click, and it’s everything: its drafts, its history, what apps load. So it’s moved to
      <code>trash/&lt;id&gt;/</code>, with what it published, and kept 30 days:
    </p>
    <CodeBlock :code="trash" file="packages/server/src/store/trash.ts" />
    <ul>
      <li>
        Everything is copied before anything is removed: a move cut short leaves the library twice, never nowhere.
      </li>
      <li>
        Bringing it back is refused (409) when a library has been made since with its id: one is never written over by the
        other.
      </li>
      <li>Nothing runs on a timer: what’s older than 30 days goes whenever the trash is read or added to.</li>
    </ul>
    <Callout kind="tip">
      <p>
        Before the trash, your repo deleted a library’s folder first and its entry after: a delete cut short left a
        library listed with nothing in it, which you can see and delete again, never drafts left behind under a library
        nobody can see.
      </p>
    </Callout>
  </Step>

  <Step :n="7" title="Uploads">
    <p>
      A library’s logo is an image the studio uploads and apps load. JSON carries it as base64, and it’s checked three
      ways before it’s kept: its name’s ending, its size, and how its bytes start.
    </p>
    <CodeBlock :code="uploads" file="packages/server/src/store/uploads.ts" />
    <CodeBlock :code="images" file="packages/server/src/store/images.ts" />
    <p>It’s published as it’s saved, open to any app, and cached for good:</p>
    <CodeBlock :code="uploaded" file="packages/server/src/routes/uploaded.ts" />
    <Callout kind="why">
      <p>
        The name says <code>logo.png</code>; the bytes say what it is. A file that only claims to be an image might be a
        page, and a browser might run it. And an SVG can hold a script: served on its own, it’s sandboxed, so opening one
        runs nothing.
      </p>
    </Callout>
  </Step>

  <Step :n="8" title="Locks">
    <p>
      Chapter 14 let in only localhost. Deployed, a studio is locked. Every lock has one shape: a function of the request,
      and the host’s <code>env</code>, answering whether it’s let in, and, if it can ask for something, what.
    </p>
    <CodeBlock :code="authShape" file="one shape" :numbers="false" />
    <p>
      A secret may be a value, or read from a Worker’s <code>env</code>, which only comes with each request. None set lets
      nobody in:
    </p>
    <CodeBlock :code="setting" file="packages/server/src/auth/setting.ts" />
    <CodeBlock :code="sameToken" file="packages/server/src/auth/sameToken.ts" />
    <CodeBlock :code="bearerToken" file="packages/server/src/auth/bearerToken.ts" />
    <Callout kind="why" title="Why compare digests">
      <p>
        <code>given === expected</code> stops at the first byte that differs, so a guess that’s right for longer takes
        longer to refuse: time it, and you learn the token a byte at a time. A SHA-256 digest is always 32 bytes, and
        every one of both is compared, so a refusal takes as long whatever was sent.
      </p>
    </Callout>
    <p>
      The handler decides what a refusal says: a lock that asks gets 401 and its <code>WWW-Authenticate</code>; one with
      nothing to ask for, 403. And a POST must say it’s JSON:
    </p>
    <CodeBlock :code="refused" file="packages/server/src/answers.ts" :numbers="false" />
    <Callout kind="why">
      <p>
        A browser sends a POST of plain text or a form from any site, without asking first, and any page you visit can
        reach your studio’s server on localhost. A POST that says it’s JSON can’t be sent that way: the browser asks the
        server first, and the server says yes only to its own studio.
      </p>
    </Callout>
    <p>A script signs in from its environment, through the sdk’s <code>./login</code>:</p>
    <CodeBlock :code="serverHeaders" file="packages/sdk/src/login/serverHeaders.ts" />
    <CodeBlock :code="scriptLogin" lang="sh" file="terminal" :numbers="false" />
  </Step>

  <Step :n="9" title="The routes">
    <p>
      The router learns <code>:name</code>, a part of the path given to the route decoded, and the methods that change
      things:
    </p>
    <CodeBlock :code="router" file="packages/server/src/router.ts" />
    <p>Each route is short: find the library, read the body, ask the store.</p>
    <CodeBlock :code="libraryRoutes" file="packages/server/src/routes/libraries.ts" />
    <CodeBlock :code="draftingRoutes" file="packages/server/src/routes/drafting.ts" />
    <p>And the handler keeps one store for each Storage:</p>
    <CodeBlock :code="handler" file="packages/server/src/handler.ts" />
    <Callout kind="why" title="Why one store for each Storage">
      <p>
        The queue is the store’s. A store made for each request would have a queue of its own, and two requests’ changes
        would never take turns. In Node one Storage serves every request, so one store, one queue. Kept in a
        <code>WeakMap</code>, a Worker’s Storage, made for a request, takes its store with it when it goes.
      </p>
    </Callout>
    <p>What it answers now, read from <code>SERVER_ROUTES</code>:</p>
    <div class="c15-routes">
      <section v-for="group in SERVER_ROUTES" :key="group.id" class="c15-routes-group">
        <h4>{{ group.title }}<span v-if="group.open"> open to anyone</span></h4>
        <ul>
          <li v-for="route in group.routes" :key="`${route.method} ${route.path}`">
            <code>{{ route.method }} {{ route.path }}</code> {{ route.does }}
          </li>
        </ul>
      </section>
    </div>
    <p>Here, the tutorial’s studio runs it, as chapter 14’s did. Try it from a terminal:</p>
    <CodeBlock :code="run" lang="sh" file="terminal" :numbers="false" />
  </Step>

  <Step :n="10" title="The client">
    <p>
      The studio’s page, and any script, asks the server through the sdk’s <code>./client</code>: plain functions, the
      paths filled in, the answers unwrapped. First, a request that says what went wrong:
    </p>
    <CodeBlock :code="requests" file="packages/sdk/src/client/requests.ts" />
    <p>
      The server refused? It’s a <code>ServerError</code>, with the server’s own sentence and status. A 409 isn’t a crash:
      it’s someone else’s save, said in words to show. Then the revisions, kept for you:
    </p>
    <CodeBlock :code="revisions" file="packages/sdk/src/client/revisions.ts" />
    <CodeBlock :code="client" file="packages/sdk/src/client/client.ts" />
    <p>Drafts are brought up through core’s format steps as they’re read, so core’s <code>./editing</code> shares them:</p>
    <CodeBlock :code="editing" file="packages/core/src/editing.ts" :numbers="false" :added="[2]" />
    <CodeBlock :code="usingIt" file="a script" :numbers="false" />
    <Callout kind="tip" title="Lighter than the real one">
      <p>
        Your repo’s versions go further. Storage comes in R2 and S3 too, run against the same contract with fakes. The
        store keeps icons, samples, preview files, fonts with their <code>fonts.css</code>, and the studio’s settings,
        each checked and refused in a sentence, and a webview (<code>news.player</code>) has its library’s. The locks add
        <code>basicAuth</code> and Cloudflare Access, the same shape. The routes add a summary of every library at once,
        deleting an image, and fonts. The client shares a read on its way and joins a change pressed twice, and a module’s
        own client is built over its requests and revisions.
      </p>
    </Callout>
    <Callout kind="why" title="Where your repo goes past the prototype">
      <ul>
        <li><code>within</code> checks every key, so <code>..</code> can’t climb out; and <code>list('')</code> works inside a folder.</li>
        <li>Every storage reads what isn’t there as <code>undefined</code>, a folder read as a file too.</li>
        <li>A snapshot’s id is always after the newest’s, so two in one millisecond never share one.</li>
        <li>Deleting copies everything to the trash before removing anything; before the trash, the folder went before the entry.</li>
        <li>The handler keeps one store for each Storage, so every host’s changes take turns in one queue.</li>
        <li>Tokens are compared as digests, so a refusal says nothing of the token’s length.</li>
        <li>Every lock is one shape, and the handler alone decides 401 or 403.</li>
      </ul>
    </Callout>
    <p>
      The studio keeps its work now, but it’s still one page, and every feature you’d add would grow it. Making it an app
      of pages built of modules, each a feature a studio can leave out, with a half in the page and a half in the server,
      is <a href="#/chapter/studio">chapter 16</a>.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="15" />
  <SolutionPeek
    :milestone="15"
    :files="[
      'packages/server/src/storage/folder.ts',
      'packages/server/src/node/fileStorage.ts',
      'packages/sdk/src/api/api.ts',
      'packages/server/src/store/changeQueue.ts',
      'packages/server/src/store/drafting.ts',
      'packages/server/src/store/history.ts',
      'packages/server/src/store/trash.ts',
      'packages/server/src/store/uploads.ts',
      'packages/server/src/auth/bearerToken.ts',
      'packages/server/src/handler.ts',
      'packages/sdk/src/client/requests.ts',
      'packages/sdk/src/client/client.ts',
    ]"
  />
  <CompareReal :files="compareStorage" root="packages/server/src" />
  <CompareReal :files="compareClient" root="packages/sdk/src" />
  <CheckYourself :questions="questions" />
</template>

<style scoped>
.c15-routes {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.c15-routes-group {
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c15-routes-group h4 {
  margin: 0 0 0.4rem;
  font-size: 0.9rem;
}
.c15-routes-group h4 span {
  font-weight: 400;
  color: var(--muted);
  font-size: 0.8rem;
}
.c15-routes-group ul {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.85rem;
  color: var(--muted);
}
.c15-routes-group code {
  color: var(--text);
}
</style>
