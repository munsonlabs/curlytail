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
import C14Servers from './parts/C14Servers.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 14's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(14, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/
  packages/
    server/src/                   the handler, built once: router, errors, CORS
      node/                       @curlytail/server/node: the handler in Node, and in Vite's dev server
    core/test/shared.spec.ts      every entry of core shared, or a test fails
    modules/builds/               @curlytail/builds: an app's install, as a module
      src/                        app.json read, defineApp, previewPage
      src/vite/                   curlytail(), the plugin that installs it
  examples/stories/
    packages/kit/src/studio.ts    its studio entry, made with defineApp
    apps/feed/install/            gone: it's the builds module now
  apps/studio/src/install/        readAppJson gone too: imported from @curlytail/builds`

const serverError = lines('packages/server/src/serverError.ts')
const answers = lines('packages/server/src/answers.ts')
const router = lines('packages/server/src/router.ts')
const paths = lines('packages/server/src/paths.ts')
const cors = lines('packages/server/src/cors.ts')
const published = lines('packages/server/src/routes/published.ts')
const health = lines('packages/server/src/routes/health.ts')
const handler = lines('packages/server/src/handler.ts')
const serverIndex = lines('packages/server/src/index.ts')
const serverExports = `"exports": {
  ".": "./src/index.ts",
  "./node": "./src/node/index.ts"
}`

const middleware = lines('packages/server/src/node/middleware.ts')
const fileStorage = lines('packages/server/src/node/fileStorage.ts')
const devServer = lines('packages/server/src/node/devServer.ts')
const nodeIndex = lines('packages/server/src/node/index.ts')
const studioConfig = `// apps/studio/vite.config.ts: the studio's own dev server, its server inside it.
import { fileURLToPath } from 'node:url'
// From its source: a Vite config loads before any alias applies, so it can't import a package that isn't built.
import { curlytailServer } from '../../packages/server/src/node/index.ts'

export default {
  plugins: [vue(), curlytailServer({ folder: fileURLToPath(new URL('./server/data', import.meta.url)) })],
}`

const sharedTest = `import { SHARED_MODULES } from '@curlytail/core/shared'
import manifest from '../package.json'

it('names every entry of core but the one that shares them, so a new entry is shared once it’s listed', () => {
  const entries = Object.keys(manifest.exports).filter((entry) => entry !== './shared')
  const names = entries.map((entry) => \`@curlytail/core\${entry.slice(1)}\`)
  expect(SHARED_MODULES.filter((id) => id !== 'vue')).toEqual(names)
})`

const buildsPackage = lines('packages/modules/builds/package.json')
const appJson = lines('packages/modules/builds/src/appJson.ts')
const buildsIndex = lines('packages/modules/builds/src/index.ts')
const app = lines('packages/modules/builds/src/app.ts')
const previewPage = lines('packages/modules/builds/src/previewPage.ts')
const studioEntry = lines('examples/stories/packages/kit/src/studio.ts')
const appJsonFormats = `// format 0: no format, its webviews by id, each page in its build's folder
{ "id": "news", "version": "be063c4c9239", "base": "be063c4c9239/", "files": ["studio/index.js"], "webviews": ["page"] }

// read as format 1 reads it
{ "format": 0, "id": "news", "name": "news", "version": "be063c4c9239", "base": "be063c4c9239/",
  "files": ["studio/index.js"], "webviews": { "page": "be063c4c9239/webviews/page/" } }`
const loadAppImports = lines('apps/studio/src/install/loadApp.ts', 1, 3)

const options = lines('packages/modules/builds/src/vite/options.ts')
const studioEntryConfig = lines('packages/modules/builds/src/vite/studioEntry.ts')
const writeAppJson = lines('packages/modules/builds/src/vite/writeAppJson.ts', 1, 4)
const serveFolder = lines('packages/modules/builds/src/vite/serveFolder.ts')
const devInstall = lines('packages/modules/builds/src/vite/devInstall.ts')
const plugin = lines('packages/modules/builds/src/vite/curlytail.ts')
const vitePluginIndex = lines('packages/modules/builds/src/vite/index.ts')
const feedConfig = `// examples/stories/apps/feed/vite.config.ts
import { fileURLToPath } from 'node:url'
import { curlytail } from '../../../../packages/modules/builds/src/vite/index.ts'

const kitAt = (path) => fileURLToPath(new URL(\`../../packages/kit/src/\${path}\`, import.meta.url))

export default {
  plugins: [vue(), curlytail({ id: 'stories', name: 'Stories', entry: kitAt('studio.ts') })],
}`

const studioAddress = `// apps/studio/vite.config.ts: in vite dev, the studio opens the feed's dev install while none is remembered.
const FEED_IN_DEV = 'http://localhost:5320/curlytail'

function appAddressInDev({ command, mode }) {
  if (command !== 'serve' || mode !== 'development') return {}
  const { VITE_APP_ADDRESS = FEED_IN_DEV } = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_')
  return { 'import.meta.env.VITE_APP_ADDRESS': JSON.stringify(VITE_APP_ADDRESS) }
}

export default (env) => ({ plugins: [/* … */], define: appAddressInDev(env) })`
const oneCommand = `# from your repo's root: the feed on 5320, the studio on 5197
vp run --filter studio-app --filter stories-feed --parallel --log labeled dev`

const run = `npm run app local                   # your feed and studio, as you work on them
npm run app local -- --solution     milestone 14's`
const runOut = `▸ The feed, from workspace: http://localhost:5311, its kit served at http://localhost:5311/curlytail as it builds
▸ The studio, from workspace: http://localhost:5310/`

const files = [
  { path: 'packages/server/package.json', change: 'edit', note: './node' },
  { path: 'packages/server/src/index.ts', change: 'edit', note: 'ServerError too' },
  { path: 'packages/server/src/serverError.ts', change: 'new' },
  { path: 'packages/server/src/answers.ts', change: 'new', note: 'answerError' },
  { path: 'packages/server/src/router.ts', change: 'new', note: 'createRouter' },
  { path: 'packages/server/src/paths.ts', change: 'new' },
  { path: 'packages/server/src/cors.ts', change: 'new' },
  { path: 'packages/server/src/handler.ts', change: 'edit', note: 'fetch, routes()' },
  { path: 'packages/server/src/routes/published.ts', change: 'edit', note: 'publishedRoutes' },
  { path: 'packages/server/src/routes/health.ts', change: 'new' },
  { path: 'packages/server/src/node/index.ts', change: 'new' },
  { path: 'packages/server/src/node/middleware.ts', change: 'new', note: 'toNodeMiddleware' },
  { path: 'packages/server/src/node/fileStorage.ts', change: 'new' },
  { path: 'packages/server/src/node/devServer.ts', change: 'new', note: 'curlytailServer, localOnly' },
  { path: 'packages/core/test/shared.spec.ts', change: 'edit', note: 'every entry shared' },
  { path: 'packages/modules/builds/package.json', change: 'new', note: '@curlytail/builds' },
  { path: 'packages/modules/builds/src/index.ts', change: 'new' },
  { path: 'packages/modules/builds/src/appJson.ts', change: 'new', note: 'readAppJson, moved here' },
  { path: 'packages/modules/builds/src/app.ts', change: 'new', note: 'defineApp' },
  { path: 'packages/modules/builds/src/previewPage.ts', change: 'new' },
  { path: 'packages/modules/builds/src/vite/index.ts', change: 'new' },
  { path: 'packages/modules/builds/src/vite/options.ts', change: 'new' },
  { path: 'packages/modules/builds/src/vite/studioEntry.ts', change: 'new', note: 'from the feed’s install/' },
  { path: 'packages/modules/builds/src/vite/writeAppJson.ts', change: 'new', note: 'from the feed’s install/' },
  { path: 'packages/modules/builds/src/vite/serveFolder.ts', change: 'new' },
  { path: 'packages/modules/builds/src/vite/devInstall.ts', change: 'new' },
  { path: 'packages/modules/builds/src/vite/curlytail.ts', change: 'new', note: 'the plugin' },
  { path: 'examples/stories/packages/kit/src/studio.ts', change: 'edit', note: 'defineApp' },
  { path: 'examples/stories/apps/feed/vite.config.ts', change: 'edit', note: 'curlytail()' },
  { path: 'apps/studio/src/install/loadApp.ts', change: 'edit', note: 'readAppJson from @curlytail/builds' },
  { path: 'apps/studio/vite.config.ts', change: 'edit', note: 'curlytailServer, the feed’s address' },
]

const tasks = [
  {
    id: 'local-handler',
    text: 'Build the handler once: <code>router.ts</code>, <code>serverError.ts</code>, <code>answers.ts</code>, <code>cors.ts</code>, and <code>handler.ts</code>’s <code>fetch</code> and <code>routes()</code>.',
    hint: 'Your chapter 13 tests must stay green: the handler is still callable, <code>handle(request, { storage, page })</code>, and that’s now just <code>fetch</code>, then the page.',
  },
  {
    id: 'local-node',
    text: 'Write <code>src/node/</code>: <code>toNodeMiddleware</code>, <code>fileStorage</code>, and <code>curlytailServer</code> with <code>localOnly</code>, then add <code>"./node"</code> to the package’s <code>exports</code>.',
  },
  { id: 'local-shared', text: 'Add the test that every entry of core is in <code>SHARED_MODULES</code>, read from core’s <code>package.json</code>.' },
  {
    id: 'local-builds',
    text: 'Make <code>packages/modules/builds</code>: move <code>readAppJson</code> there and teach it format 0, write <code>defineApp</code> and <code>previewPage</code>, and use <code>defineApp</code> in the kit’s <code>studio.ts</code>.',
    hint: 'Move, don’t start again: <code>git mv</code> the studio’s <code>readAppJson.ts</code>, so its history comes with it.',
  },
  {
    id: 'local-plugin',
    text: 'Move the feed’s <code>install/</code> into <code>src/vite/</code> as <code>curlytail()</code>, give it a dev server half, and add it to the feed’s <code>vite.config.ts</code>. Run <code>npm run check 14</code>.',
    hint: 'Hang on to what <code>devInstall</code> returns. Without it, closing a server in middleware mode leaves the watcher running, and Node never exits.',
  },
  { id: 'local-run', text: 'Run the loop: <code>npm run app local</code>. Change a block in the kit, reload the studio, and watch the version change.' },
]

const compareServer = [
  {
    path: 'handler.js',
    adds: [
      'Built on Hono: its router, its CORS, and compression, ETags and a body limit on every answer.',
      'Runs modules: each module’s server part brings routes under <code>/api/&lt;name&gt;/</code>, sees a store scoped to its own folders, and offers services the others reach it by.',
    ],
  },
  {
    path: 'node.js',
    adds: [
      'The same <code>toNodeMiddleware</code>, through Hono’s Node adapter rather than by hand.',
      '<code>serveStudio</code>: the whole studio on any Node host or in a container, its pages and its server, behind a password or Access.',
    ],
  },
]

const compareBuilds = [
  {
    path: 'appJson.js',
    adds: ['The same reading, any format up to its own. Its <code>previewPage</code> fills only <code>{origin}</code>, and leaves the rest for the studio.'],
  },
  {
    path: 'app.js',
    adds: [
      'An app says much more: its webviews, each with its own kit and widgets, layouts, examples, branding, and functions a studio calls to describe a sample.',
    ],
  },
  {
    path: 'config.js',
    adds: ['Checks every option the plugin takes: webviews, the studio it publishes to, where it’s deployed.'],
  },
  {
    path: 'vite/curlytail.js',
    adds: [
      'Installs every part, not only the studio entry: each webview’s page, and a kit’s manifest worked out by loading the entry in Node.',
      'Serves any file type at <code>at</code>, a folder’s <code>index.html</code> for a webview’s address.',
    ],
  },
  {
    path: 'build/devApp.js',
    adds: ['Watches each part with a Vite of its own, and writes <code>app.json</code> once every part has built, so a studio never reads a half-built install.'],
  },
]

const questions = [
  {
    q: 'Why build the routes once, and pass the storage with each request?',
    a: 'The routes are the same for every request, so building them each time is waste. The storage may not be: in a Worker, each request brings its own bindings, and the bucket is only reachable through them. So what never changes is made once, and what can is handed in.',
  },
  {
    q: 'Why does <code>fetch</code> answer <code>undefined</code>, and the middleware call <code>next()</code>, for a path that isn’t the server’s, rather than a 404?',
    a: 'Because it isn’t the server’s to answer. The server runs beside something else: the studio’s pages, Vite’s dev server, a host’s static files. A 404 would say “nothing’s here” when the page is; passing it on lets whatever serves the rest answer it.',
  },
  {
    q: 'Why can one storage serve every request in Node, but not in a Worker?',
    a: 'A Node server is one process that lasts: the folder it writes to is there for every request. A Worker is started for a request, and its bucket comes in that request’s <code>env</code>; there’s nothing to keep between them.',
  },
  {
    q: 'Why is the API open on localhost, and refused from any other host?',
    a: 'On your machine there’s no lock in front, and you’re the only editor. But a dev server can be reached from your network, and the API writes what every reader sees; so whoever doesn’t reach it as localhost is refused. Deployed, nothing changes: the host’s lock decides.',
  },
  {
    q: 'Why would a second copy of Vue draw nothing at all?',
    a: 'A component, a <code>ref</code>, a <code>provide</code> belong to the copy that made them. A kit built with its own Vue makes blocks the studio’s Vue can’t render, and its sources inject from its own copy’s provides, which are empty. And whoever calls <code>shareModules()</code> first wins because the first is the page’s own: a later one would swap the copy out from under code already drawing with it.',
  },
  {
    q: 'Why is <code>app.json</code> the only thing a studio reads an app by?',
    a: 'So the app and the studio can deploy apart. Anything may write it, any build, any host; a studio needs only its address. Everything else is named in it, so the studio never guesses where an app keeps its files.',
  },
  {
    q: 'Why must <code>version</code> change whenever the build’s files do?',
    a: 'It’s how a studio tells a new build from the one it has. The editor is keyed by it, and a studio that drew a changed kit under an old version would undo into blocks that are gone. A hash of the files changes with them, and never without them.',
  },
  {
    q: 'Why does the plugin build the studio entry with a Vite of its own, not the app’s?',
    a: 'It’s another build: a library, one ES module, Vue and Curlytail left out, its own folder. The app’s dev server serves pages from source and never bundles; its build bundles the app, not the entry. A Vite of its own can watch the entry and rebuild it, and leave the app’s pages to the app’s.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Chapter 13 made two sites, and <code>npm run app live</code> runs them: it builds the feed as it’s deployed, then
      serves the build. Change a block in the kit and nothing happens until you stop it, build again, and start it again.
      The studio’s server runs only because the tutorial’s script wires it in; your repo’s <code>npm run dev</code> has no
      API at all. And the kit’s install lives in the feed’s own folder, where no other app can use it.
    </p>
  </Callout>

  <p>
    This chapter makes the whole loop run locally, from your repo, as you work. <strong>The server runs in Node</strong>:
    the handler is built once, and a small adapter hands it Node’s requests, so it runs inside the studio’s own dev
    server. <strong>The install becomes a module</strong>: <code>@curlytail/builds</code>, its <code>app.json</code> read
    in any format up to its own, and a Vite plugin, <code>curlytail()</code>, that any app adds. In <code>vite dev</code>
    it serves the install, rebuilt as you save. One command starts both.
  </p>

  <C14Servers />

  <h2>Build it</h2>

  <Step :n="1" title="The new folders">
    <p>
      The server grows a <code>node/</code> entry. The feed’s <code>install/</code> moves into a module, with the studio’s
      <code>readAppJson</code>, so both sides read <code>app.json</code> from one place.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="The handler, built once">
    <p>
      Chapter 13’s handler matched each path with a regular expression, every time it was asked. Give it a router
      instead: each route added once, by method and path, a path ending in <code>*</code> matching whatever follows.
    </p>
    <CodeBlock :code="router" file="packages/server/src/router.ts" />
    <p>
      <code>routes()</code> lists what’s registered: what the server answers, as data, for a test or a page that says
      so. The published routes now register themselves, and so does a health check:
    </p>
    <CodeBlock :code="published" file="packages/server/src/routes/published.ts" />
    <CodeBlock :code="health" file="packages/server/src/routes/health.ts" />
    <p>
      Errors next. A route can fail two ways. It can be asked something wrong: no such library, a name it won’t keep. That
      deserves its status and a sentence, so a route throws a <code>ServerError</code>:
    </p>
    <CodeBlock :code="serverError" file="packages/server/src/serverError.ts" />
    <p>Or it can break: the disk is full, a bug. That’s the server’s problem, not the asker’s.</p>
    <CodeBlock :code="answers" file="packages/server/src/answers.ts" />
    <Callout kind="why">
      <p>
        A stack names your files, your packages, sometimes your secrets’ names. It goes to the log, where you’ll read it.
        Whoever asked gets a 500 and a sentence: something failed, and the log says why.
      </p>
    </Callout>
    <p>
      CORS, last. Chapter 13 opened <code>/published/</code> to any address. The API stays shut to other sites, but a
      studio may live at more than one address (a preview, a custom domain), so it’s given its <code>origins</code>: only
      those get CORS headers.
    </p>
    <CodeBlock :code="paths" file="packages/server/src/paths.ts" />
    <CodeBlock :code="cors" file="packages/server/src/cors.ts" />
    <p>And the handler, which puts them together:</p>
    <CodeBlock :code="handler" file="packages/server/src/handler.ts" />
    <CodeBlock :code="serverIndex" file="packages/server/src/index.ts" />
    <ul>
      <li>
        <code>fetch(request, { storage })</code> is the web’s own shape: a <code>Request</code> in, a
        <code>Response</code> out. Anything that speaks it can run the server: a Worker, Node, a test.
      </li>
      <li>
        A path that isn’t <code>/api/</code> or <code>/published/</code> answers <code>undefined</code>, not a 404. It
        isn’t the server’s to answer; whatever runs beside it will.
      </li>
      <li>
        Called itself, it’s chapter 13’s handler still: <code>fetch</code>, then the host’s page for the rest. Nothing that
        used it changes.
      </li>
    </ul>
    <Callout kind="why">
      <p>
        The router, the routes and the origins are made once, when the handler is. The storage comes with each request,
        because on some hosts it has to: a Worker gets its bucket in each request’s bindings, and has nothing to keep
        between them.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="The server in Node">
    <p>
      Vite’s dev server, like most Node servers, speaks middleware: <code>(req, res, next)</code>, Node’s own request and
      response, and <code>next()</code> for what it doesn’t answer. Your handler speaks <code>fetch</code>. A small adapter
      turns one into the other:
    </p>
    <CodeBlock :code="middleware" file="packages/server/src/node/middleware.ts" />
    <ul>
      <li>The body is read as bytes, never as text, and the answer sent as bytes, so an image survives the trip.</li>
      <li><code>undefined</code> from <code>fetch</code> becomes <code>next()</code>: the studio’s page is Vite’s.</li>
      <li>One <code>storage</code> for every request: in Node the process lasts, and so does its folder.</li>
    </ul>
    <p>That storage is files in a folder, each key a path under it, and never outside it:</p>
    <CodeBlock :code="fileStorage" file="packages/server/src/node/fileStorage.ts" />
    <p>And the plugin that runs it in Vite’s dev server:</p>
    <CodeBlock :code="devServer" file="packages/server/src/node/devServer.ts" />
    <CodeBlock :code="nodeIndex" file="packages/server/src/node/index.ts" />
    <CodeBlock :code="serverExports" lang="json" file="packages/server/package.json" :numbers="false" :added="[3]" />
    <Callout kind="why">
      <p>
        Deployed, a lock stands in front of the studio. On your machine there’s none, and you’re its only editor, so
        <code>localOnly</code> lets in what reaches it as <code>localhost</code>, <code>127.0.0.1</code> or
        <code>[::1]</code>. But <code>vite --host</code> puts the dev server on your network, and the API writes what every
        reader sees: anyone who reaches it by another name is refused. <code>/published/</code> stays open, as it is
        deployed.
      </p>
    </Callout>
    <p>
      In your repo, the studio’s <code>vite.config.ts</code> adds it, keeping what’s published in
      <code>server/data/</code> (ignored by git):
    </p>
    <CodeBlock :code="studioConfig" file="apps/studio/vite.config.ts" :numbers="false" />
    <Callout kind="tip">
      <p>
        A Vite config is read by Node before any alias applies, so it can’t import <code>@curlytail/server/node</code> by
        name unless the package is built. Import it from its source, by path, as the stories feed’s config does.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="One Vue, one Curlytail, for good">
    <p>
      Chapter 13 shared the page’s Vue and Curlytail with the kit’s entry, and listed them in <code>SHARED_MODULES</code>
      by hand. Lists by hand fall behind. Add an entry to core, forget the list, and an entry built without it would
      bundle a second copy of that part of Curlytail: its <code>provide</code>s would never meet the page’s, and it
      would draw nothing, with no error to say why.
    </p>
    <p>So a test reads core’s <code>exports</code> and holds the list to them:</p>
    <CodeBlock :code="sharedTest" file="packages/core/test/shared.spec.ts" :numbers="false" />
    <Callout kind="why">
      <p>
        <code>./shared</code> is the one entry left out: it’s what shares the others, and code built without Curlytail
        never imports it. Every other entry is something an extension might, so it’s listed, or the test fails.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="An app’s install, as a module">
    <p>
      Two halves of one idea live apart: the feed writes <code>app.json</code>, the studio reads it. Any other app would
      need its own copy of the writer. Give the idea a module, <code>@curlytail/builds</code>, with three entries:
    </p>
    <CodeBlock :code="buildsPackage" lang="json" file="packages/modules/builds/package.json" />
    <p>
      <code>.</code> reads an install. Move the studio’s <code>readAppJson</code> here, and teach it the format before its
      own: format 0 said no <code>format</code>, and listed its webviews by id.
    </p>
    <CodeBlock :code="appJson" file="packages/modules/builds/src/appJson.ts" />
    <CodeBlock :code="appJsonFormats" lang="json" file="app.json, then and now" :numbers="false" />
    <p>
      An app may name a page that previews a library, and the studio opens it on a phone. <code>previewPage</code> fills
      in what only the studio knows:
    </p>
    <CodeBlock :code="previewPage" file="packages/modules/builds/src/previewPage.ts" />
    <CodeBlock :code="buildsIndex" file="packages/modules/builds/src/index.ts" />
    <p>
      <code>./app</code> is for the app’s side: <code>defineApp</code>, its studio entry checked. A key it doesn’t know, a
      kit that isn’t one: a sentence, as the entry loads, rather than a studio failing later with no clue why.
    </p>
    <CodeBlock :code="app" file="packages/modules/builds/src/app.ts" />
    <CodeBlock :code="studioEntry" file="examples/stories/packages/kit/src/studio.ts" />
    <Callout kind="why">
      <p>
        <code>defineApp</code> imports nothing, not even Curlytail: it’s bundled into every studio entry, and an entry
        carries only what it must. It checks a kit by its shape (<code>blocks</code> and <code>sources</code>) for the
        same reason.
      </p>
    </Callout>
    <p>The studio reads <code>app.json</code> from the module now; delete its own copy:</p>
    <CodeBlock :code="loadAppImports" file="apps/studio/src/install/loadApp.ts" :added="[1]" />
  </Step>

  <Step :n="6" title="The curlytail() plugin">
    <p>
      <code>./vite</code> is the plugin an app adds to its Vite config. It takes chapter 13’s <code>installApp</code>, and
      gives it a second half: in <code>vite dev</code>, it serves the install too. First, options it can’t use stop it,
      in a sentence, as the config loads:
    </p>
    <CodeBlock :code="options" file="packages/modules/builds/src/vite/options.ts" />
    <p>
      The studio entry’s build is chapter 13’s, moved: Vue and Curlytail left out, and now told whether it’s for a site
      (minified) or for you (readable):
    </p>
    <CodeBlock :code="studioEntryConfig" file="packages/modules/builds/src/vite/studioEntry.ts" />
    <p>
      <code>writeAppJson</code> moves as it is, its format now the module’s own <code>APP_JSON_FORMAT</code>:
    </p>
    <CodeBlock :code="writeAppJson" file="packages/modules/builds/src/vite/writeAppJson.ts (its imports)" :added="[4]" />
    <p>
      In development the install is built into <code>node_modules/.curlytail/&lt;id&gt;/</code>, out of the way, and
      served from there at <code>/curlytail/</code>:
    </p>
    <CodeBlock :code="serveFolder" file="packages/modules/builds/src/vite/serveFolder.ts" />
    <p>
      And built again as you work. Vite’s <code>build</code> takes <code>watch</code>: it builds, then builds again
      whenever the entry, or anything it imports, changes. After each, <code>app.json</code> is written, so its version
      moves with the files:
    </p>
    <CodeBlock :code="devInstall" file="packages/modules/builds/src/vite/devInstall.ts" />
    <p>The plugin puts the two halves together:</p>
    <CodeBlock :code="plugin" file="packages/modules/builds/src/vite/curlytail.ts" />
    <CodeBlock :code="vitePluginIndex" file="packages/modules/builds/src/vite/index.ts" />
    <ul>
      <li>
        <code>configureServer</code> runs in <code>vite dev</code>: the folder served, the install built, not awaited, so
        the app’s pages answer while it builds.
      </li>
      <li>
        <code>closeBundle</code> runs once a site is built, and writes the install into it, as chapter 13 did. A dev
        server closing calls it too, so it checks it’s a build.
      </li>
      <li>
        The app’s aliases go to the entry’s build, but for Vite’s own (<code>@vite/client</code>), which mean something
        only to a browser asking a dev server.
      </li>
    </ul>
    <Callout kind="why" title="Why it wraps server.close">
      <p>
        The watcher is a process of its own: until it’s closed, Node never exits. A dev server closing its HTTP server
        would take most things with it, but a server in <em>middleware mode</em> (Vite inside another server, or a
        script, as the tutorial’s are) has no HTTP server to close. So closing any server must close the watcher first.
      </p>
    </Callout>
    <p>The feed adds it, in your repo:</p>
    <CodeBlock :code="feedConfig" file="examples/stories/apps/feed/vite.config.ts" :numbers="false" />
  </Step>

  <Step :n="7" title="One command">
    <p>
      Two dev servers now: the feed’s, serving its pages and its install, and the studio’s, serving its page and its
      server. The studio should open the feed’s install without being told, as a deployed studio opens its app. In
      <code>vite dev</code>, its config gives it the feed’s dev address, unless a <code>.env</code> names another:
    </p>
    <CodeBlock :code="studioAddress" file="apps/studio/vite.config.ts" :numbers="false" />
    <p>And one command, from your repo’s root, starts both:</p>
    <CodeBlock :code="oneCommand" lang="sh" file="terminal" :numbers="false" />
    <Callout kind="tip">
      <p>
        <code>vp run</code>’s options come before the task’s name: anything after <code>dev</code> is handed to the task
        itself, so <code>vp run dev --parallel</code> would give <code>--parallel</code> to Vite. And
        <code>--parallel</code> starts both at once, neither waiting on the other: a dev server never finishes.
      </p>
    </Callout>
    <p>Here, the tutorial runs the same two servers from your tree, or a solution’s:</p>
    <CodeBlock :code="run" lang="sh" file="terminal" :numbers="false" />
    <CodeBlock :code="runOut" lang="sh" file="what it says" :numbers="false" />
    <p>
      It starts your feed in Vite’s dev server on 5311, with your <code>curlytail()</code>, and your studio on 5310, with
      your <code>curlytailServer()</code> keeping what’s published in the tutorial’s <code>.live/</code>. Open the studio:
      it has loaded the feed’s kit. Change a block’s style in the kit, save, and reload the studio: the version beside the
      app’s name has changed, and the studio draws with the kit as it is now. Publish, and reload the feed.
    </p>
    <Callout kind="tip">
      <p>
        Your feed’s dev install is built into its own <code>node_modules/.curlytail/</code>, whoever runs it. Run
        <code>npm run app local</code> or your repo’s command, not both at once, or each rebuilds over the other.
      </p>
    </Callout>
    <Callout kind="tip" title="Lighter than the real one">
      <p>
        Your repo’s versions go further. The server’s Node adapter keeps every value of a repeated header, and each cookie
        apart; <code>auth</code> is handed the host’s settings, so a Worker’s can read its bindings. <code>app.json</code>
        keeps only the fields the format names: a <code>label</code> for people, a <code>base</code> folder per build, the
        <code>studio</code> it’s published from, and the plugin writes <code>preview</code> when it’s given one. The
        plugin reads each shared module’s names as it builds, rather than leaving Rollup to, sets
        <code>process.env.NODE_ENV</code> in the entry (a browser has no <code>process</code>), and leaves a test runner’s
        server alone.
      </p>
    </Callout>
    <p>
      One thing is still missing: the studio keeps nothing but what it publishes. Reload it and your drafts are gone, two
      people editing one library would write over each other, and the server’s only lock is localhost. Giving it storage,
      a store with revisions, history and a trash, locks, and a client to ask it with, is
      <a href="#/chapter/saving">chapter 15</a>.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="14" />
  <SolutionPeek
    :milestone="14"
    :files="[
      'packages/server/src/router.ts',
      'packages/server/src/answers.ts',
      'packages/server/src/cors.ts',
      'packages/server/src/handler.ts',
      'packages/server/src/node/middleware.ts',
      'packages/server/src/node/devServer.ts',
      'packages/modules/builds/src/appJson.ts',
      'packages/modules/builds/src/app.ts',
      'packages/modules/builds/src/previewPage.ts',
      'packages/modules/builds/src/vite/studioEntry.ts',
      'packages/modules/builds/src/vite/devInstall.ts',
      'packages/modules/builds/src/vite/curlytail.ts',
    ]"
  />
  <CompareReal :files="compareServer" root="packages/server/src" />
  <CompareReal :files="compareBuilds" root="packages/modules/app-builds/src" />
  <CheckYourself :questions="questions" />
</template>
