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
import C13Loop from './parts/C13Loop.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 13's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(13, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/
  packages/
    core/src/shared.ts            one Vue, one Curlytail on a page
    server/                       @curlytail/server: package.json, src/
      src/routes/                 what each route answers
  apps/studio/src/install/        an app, loaded from its address
  examples/stories/
    packages/kit/src/studio.ts    what a studio edits the feed's widgets with
    apps/feed/
      install/                    the kit, installed beside the feed as it's built
      public/_headers             what the host sends with the install`

const serverPackage = lines('packages/server/package.json')
const published = lines('packages/server/src/routes/published.ts')
const handler = lines('packages/server/src/handler.ts')
const serverIndex = lines('packages/server/src/index.ts')

const sharedModules = lines('packages/core/src/sharedModules.ts')
const shared = lines('packages/core/src/shared.ts')
const coreExports = `"exports": {
  ".": "./src/index.ts",
  "./editing": "./src/editing.ts",
  "./shared": "./src/shared.ts"
}`
const twoVues = `// The studio's page: its own Vue, which made the studio's components.
import { createApp, inject } from 'vue'

// The kit's entry, had it brought a Vue of its own: a second copy.
import { inject } from 'vue' // another inject, reading another copy's provides: it finds nothing`

const studioEntry = lines('examples/stories/packages/kit/src/studio.ts')
const sharedPlugin = lines('examples/stories/apps/feed/install/sharedModules.ts')
const appJson = lines('examples/stories/apps/feed/install/appJson.ts')
const installApp = lines('examples/stories/apps/feed/install/installApp.ts')
const appJsonFile = `{
  "format": 1,
  "id": "stories",
  "name": "Stories",
  "version": "82c4a6995d04",
  "files": ["studio/index.js"]
}`
const builtEntry = `const o = await globalThis.__curlytail.load("@curlytail/core"), i = await globalThis.__curlytail.load("vue"), …
const storySource = { id: "story", setup: ({ data }) => ({ title: i.computed(() => data.value.title), … }) }
…
export { studio as default }`
const viteConfig = `// What \`npm run app live\` adds to the feed's build. In the real repo, this is the feed's vite.config.ts.
import vue from '@vitejs/plugin-vue'
import { installApp } from './install/installApp'

export default {
  plugins: [vue(), installApp({ id: 'stories', name: 'Stories', entry: '../../packages/kit/src/studio.ts', alias })],
  resolve: { alias },
}`
const headers = `/curlytail/*
  Access-Control-Allow-Origin: *
  Cache-Control: no-cache`

const publishedBase = lines('examples/stories/apps/feed/src/publishedBase.ts')
const feedApp = lines('examples/stories/apps/feed/src/App.vue', 1, 9)

const readAppJson = lines('apps/studio/src/install/readAppJson.ts')
const importEntry = lines('apps/studio/src/install/importEntry.ts')
const loadApp = lines('apps/studio/src/install/loadApp.ts')
const publishedWidgets = lines('apps/studio/src/install/publishedWidgets.ts')
const publishLibrary = lines('apps/studio/src/server.ts')
const studioScript = lines('apps/studio/src/App.vue', 1, 38)
const studioTemplate = lines('apps/studio/src/App.vue', 40, 70)

const run = `npm run app live                    # your feed and studio, the whole loop
npm run app live -- --solution      milestone 13's`
const runOut = `▸ The feed, built from workspace: http://localhost:5311, its kit installed at http://localhost:5311/curlytail
▸ The studio, from workspace: http://localhost:5310/`

const pagesFunction = `// apps/studio/functions/[[path]].ts: Pages runs it for what _routes.json sends it.
import { createHandler } from '@curlytail/server'

const handle = createHandler({ auth: checkedByAccess }) // Access's signed token, checked, never just its header
export const onRequest = ({ request, env, next }) =>
  handle(request, { storage: r2Storage(env.LIBRARIES), page: () => next() })`
const routes = `{ "version": 1, "include": ["/api/*", "/published/*"], "exclude": [] }`
const deploy = `# the feed, its own site: it reads what the studio publishes
VITE_PUBLISHED=https://studio.example.com/published/stories/ vite build   # dist/, and dist/curlytail/
wrangler pages deploy dist --project-name <the app's project>

# the studio: its page as static files, its server the Function
VITE_APP_ADDRESS=https://app.example.com/curlytail vite build
wrangler pages deploy dist --project-name <the studio's project>`

const files = [
  { path: 'packages/server/package.json', change: 'new', note: '@curlytail/server' },
  { path: 'packages/server/src/index.ts', change: 'new' },
  { path: 'packages/server/src/handler.ts', change: 'new', note: 'createHandler' },
  { path: 'packages/server/src/routes/published.ts', change: 'new', note: 'readPublished, writePublished' },
  { path: 'packages/core/package.json', change: 'edit', note: './shared' },
  { path: 'packages/core/src/sharedModules.ts', change: 'new', note: 'SHARED_MODULES, SHARED_KEY' },
  { path: 'packages/core/src/shared.ts', change: 'new', note: 'shareModules' },
  { path: 'examples/stories/packages/kit/src/studio.ts', change: 'new', note: '{ kit, samples, widgets }' },
  { path: 'examples/stories/apps/feed/install/sharedModules.ts', change: 'new' },
  { path: 'examples/stories/apps/feed/install/appJson.ts', change: 'new', note: 'writeAppJson' },
  { path: 'examples/stories/apps/feed/install/installApp.ts', change: 'new', note: 'the Vite plugin' },
  { path: 'examples/stories/apps/feed/public/_headers', change: 'new' },
  { path: 'examples/stories/apps/feed/src/publishedBase.ts', change: 'new' },
  { path: 'examples/stories/apps/feed/src/App.vue', change: 'edit', note: 'reads from publishedBase()' },
  { path: 'apps/studio/package.json', change: 'edit', note: 'no stories-kit' },
  { path: 'apps/studio/src/install/readAppJson.ts', change: 'new' },
  { path: 'apps/studio/src/install/importEntry.ts', change: 'new' },
  { path: 'apps/studio/src/install/loadApp.ts', change: 'new', note: 'loadAppAt' },
  { path: 'apps/studio/src/install/publishedWidgets.ts', change: 'new' },
  { path: 'apps/studio/src/server.ts', change: 'new', note: 'publishLibrary' },
  { path: 'apps/studio/src/App.vue', change: 'edit', note: 'an address box, and Publish' },
]

const tasks = [
  {
    id: 'live-server',
    text: 'Make <code>packages/server</code>: <code>routes/published.ts</code>, <code>handler.ts</code>’s <code>createHandler</code>, and <code>index.ts</code>.',
    hint: 'A file whose name has a hash before <code>.json</code> never changes; anything else might. That one test decides the cache header.',
  },
  {
    id: 'live-shared',
    text: 'Write core’s <code>sharedModules.ts</code> and <code>shared.ts</code>, and add <code>"./shared"</code> to its <code>exports</code>.',
  },
  { id: 'live-entry', text: 'Give the stories kit its studio entry, <code>src/studio.ts</code>.' },
  {
    id: 'live-install',
    text: 'Write the feed’s <code>install/</code>: <code>sharedModules.ts</code>, <code>appJson.ts</code> and <code>installApp.ts</code>, and its <code>public/_headers</code>.',
    hint: 'Run <code>node scripts/build.js workspace /tmp/feed</code> and read <code>/tmp/feed/curlytail/studio/index.js</code>: you should find <code>globalThis.__curlytail.load("vue")</code>, and no Vue of its own.',
  },
  { id: 'live-feed', text: 'Write the feed’s <code>src/publishedBase.ts</code>, and read the library from it in <code>App.vue</code>.' },
  {
    id: 'live-load',
    text: 'Write the studio’s <code>install/</code>: <code>readAppJson.ts</code>, <code>importEntry.ts</code>, <code>loadApp.ts</code> and <code>publishedWidgets.ts</code>.',
    hint: 'Every way it can fail answers <code>{ problem }</code>, a sentence. Nothing a user types, and no app at the other end, should ever throw.',
  },
  { id: 'live-studio', text: 'Write <code>src/server.ts</code>’s <code>publishLibrary</code>, then the studio’s <code>App.vue</code>: the address box, the editor, Publish. Run <code>npm run check 13</code>.' },
  { id: 'live-run', text: 'Run the loop: <code>npm run app live</code>. Edit a headline in the studio, publish, and reload the feed.' },
]

const compareCore = [
  {
    path: 'shared.js',
    adds: [
      'Shares every entry an extension might import: <code>video</code>, <code>icon</code>, <code>embeds</code>, <code>forms</code>, <code>starter</code>, <code>element</code>.',
      'The same <code>shareModules</code>, called by every host that loads code built without Curlytail: the studio, and an app loading a kit extension.',
    ],
  },
]

const compareServer = [
  {
    path: 'routes/published.js',
    adds: [
      'Libraries’ images and fonts, each cached for good under a fingerprinted name, the fonts’ stylesheet never cached, and an SVG sandboxed so it runs no script.',
      'Releases and channels: what’s published is a release that never changes, and a channel (Live, Preview) points at one.',
    ],
  },
]

const compareBuilds = [
  {
    path: 'appJson.js',
    adds: ['<code>app.json</code> says more: the app’s webviews and the page a phone preview opens, and an older format’s fields read as today’s.'],
  },
  {
    path: 'vite/curlytail.js',
    adds: [
      'One plugin an app adds to its Vite config: it installs the kit, its webviews and its manifest, and in development serves them from the dev server, so a studio can load an app that isn’t built yet.',
    ],
  },
  {
    path: 'vite/studioEntry.js',
    adds: [
      'Reads each shared module’s names as the build starts, and exports each as a lookup of its own, so a page whose Curlytail is too old says which name it hasn’t got, rather than drawing with something missing.',
    ],
  },
  {
    path: 'studio/loadApp.js',
    adds: ['The same steps: <code>app.json</code> fresh, the entry imported once <code>shareModules()</code> has run, and every failure a sentence.'],
  },
  {
    path: 'studio/address.js',
    adds: [
      'Says what’s wrong with an address as it’s typed, and offers the one most libraries use. Beside it, <code>followInstalls.js</code> watches each install’s version and reloads the studio when a new build appears.',
    ],
  },
]

const questions = [
  {
    q: 'Why does the kit go from the app to the studio, while the widgets go from the studio to the app?',
    a: 'Each goes from where it’s made to where it’s used. The kit is code: it’s written, tested and released with the app, so the app’s build is where it comes from, and the studio edits with whatever the app has now. The widgets are data: they’re made in the studio, by people who don’t release the app, and the app reads them whenever they change.',
  },
  {
    q: 'Why must the studio give the kit its own Vue and Curlytail, rather than the kit bringing them?',
    a: 'A component belongs to the Vue that made it, and <code>provide</code> and <code>inject</code> only meet inside one copy. A kit with its own Vue would make blocks the studio’s Vue can’t draw, and its sources couldn’t inject what the studio’s <code>&lt;Widget&gt;</code> provides. So the entry is built without them, and asks the page for its own.',
  },
  {
    q: 'Why is the install beside the app, not on a site of its own?',
    a: 'So it’s released with the app, at the same time, from the same code. Whatever’s at <code>&lt;app&gt;/curlytail/</code> is always the kit the deployed app draws with; a site of its own could fall behind, and the studio would edit with a kit the app no longer has.',
  },
  {
    q: 'Why is the index sent <code>no-cache</code> and a widget’s file <code>immutable</code>?',
    a: 'A widget’s file is named by a hash of what’s in it, so a changed widget is a new name, and an old name is never changed: it can be kept for good. The index keeps its name and changes with every publish, so a reader must ask for it each time; <code>no-cache</code> still lets it keep a copy, and ask only whether it changed.',
  },
  {
    q: 'Why is <code>/published/</code> open to any address, while <code>/api/</code> is locked?',
    a: 'Apps read what’s published from their own sites, and anyone may read it, as anyone may read the app. Writing it changes what every reader sees, so only the studio’s editors may, through its lock.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Your feed and your studio still run side by side on your machine, and they meet in a folder: the studio imports the
      stories kit by name, and <code>publish.ts</code> writes files the feed serves itself. Online they’re two sites, at two
      addresses, released at different times. The studio can’t import an app’s kit it was never built with, and the feed
      can’t read files written into another site’s folder.
    </p>
  </Callout>

  <p>
    So each part goes from where it’s made to where it’s used. <strong>The kit goes from the app to the studio</strong>:
    the app’s build installs a copy of its kit beside it, at <code>/curlytail/</code>, and the studio loads it by the app’s
    address. <strong>The widgets go from the studio to the app</strong>: the studio publishes them to its server’s
    <code>/published/</code>, and the app reads them from there. Two small rules make it safe: the kit is built without Vue
    and Curlytail, and uses the studio’s own; and what’s published is cached by its name, for good or not at all.
  </p>

  <C13Loop />

  <h2>Build it</h2>

  <Step :n="1" title="The new folders">
    <p>
      A server package, a shared entry in core, and an <code>install/</code> on each side: the feed’s, which writes the
      install, and the studio’s, which reads it.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="The studio’s server">
    <p>
      Until now the feed served what was published itself. Now the studio keeps it, so it needs a server. Keep it a
      function, from a request to an answer, so any host can run it: a Pages Function, a Node server, or your dev server.
    </p>
    <CodeBlock :code="serverPackage" lang="json" file="packages/server/package.json" />
    <p>What’s published is read by any app, and written only by the studio:</p>
    <CodeBlock :code="published" file="packages/server/src/routes/published.ts" />
    <ul>
      <li>A name is letters, digits and dashes, in folders, ending <code>.json</code>: nothing else is read or written.</li>
      <li>
        <code>cacheFor</code> is the rule chapter 10 set up. A widget’s file is named by its hash, so it’s kept for a year,
        <code>immutable</code>. Anything else, the index above all, is <code>no-cache</code>: a reader may keep it, but asks
        each time whether it changed.
      </li>
      <li>
        Every answer under <code>/published/</code>, even a 404, carries <code>Access-Control-Allow-Origin: *</code>: the feed
        is on another site, and a browser won’t let it read the answer without it. <code>allowApps</code> answers a browser
        that asks first.
      </li>
    </ul>
    <p>And the handler, which sends each request its way:</p>
    <CodeBlock :code="handler" file="packages/server/src/handler.ts" />
    <CodeBlock :code="serverIndex" file="packages/server/src/index.ts" />
    <Callout kind="why">
      <p>
        <code>/published/</code> is answered before <code>auth</code> is asked: anyone may read what’s published, as anyone
        may open the app. Everything else is behind the lock, and the lock is the host’s: <code>auth</code> is given, not
        written here. Deployed, it checks the login in front of the studio; on your machine, <code>npm run app</code> lets
        you in.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="One Vue, one Curlytail">
    <p>
      The studio will run code from another build: the kit’s. If that build brought its own Vue, the page would have two,
      and nothing would draw.
    </p>
    <CodeBlock :code="twoVues" file="why two copies fail" :numbers="false" />
    <p>
      A component, a <code>ref</code>, a <code>provide</code>: each belongs to the copy that made it. The studio’s
      <code>&lt;Widget&gt;</code> provides the kit with its own Vue, and blocks made by another Vue inject from another
      Vue’s provides, which are empty. Curlytail is the same: two copies, two <code>provideKit</code>s that never meet. So
      the kit is built <em>without</em> them, and asks the page for its own. Core says what’s shared, and where to find it:
    </p>
    <CodeBlock :code="sharedModules" file="packages/core/src/sharedModules.ts" />
    <CodeBlock :code="shared" file="packages/core/src/shared.ts" />
    <p>
      <code>shareModules()</code> puts <code>{ load(id) }</code> on the page, at <code>globalThis.__curlytail</code>.
      <code>load('vue')</code> answers the very Vue the studio imports, as <code>import('vue')</code> runs in the studio’s
      own build. <code>??=</code> keeps the first: call it again, from anywhere, and nothing changes. An id it doesn’t
      share is refused, never guessed. Give it its own entry, so an app that never loads other code never imports it:
    </p>
    <CodeBlock :code="coreExports" lang="json" file="packages/core/package.json" :numbers="false" :added="[4]" />
    <Callout kind="tip">
      <p>
        <code>sharedModules.ts</code> is apart from <code>shared.ts</code> because Node reads it too: the build in the next
        step needs the list, and can’t import core’s <code>.vue</code> files.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="The kit’s studio entry">
    <p>What a studio needs from an app is three things: its kit, stories to draw with, and the widgets to start from.</p>
    <CodeBlock :code="studioEntry" file="examples/stories/packages/kit/src/studio.ts" />
  </Step>

  <Step :n="5" title="Install the kit beside the app">
    <p>
      The feed’s build now does one more thing: it builds that entry on its own, into <code>curlytail/studio/</code>, and
      writes <code>curlytail/app.json</code> beside it. First, a plugin that leaves Vue and Curlytail out:
    </p>
    <CodeBlock :code="sharedPlugin" file="examples/stories/apps/feed/install/sharedModules.ts" />
    <p>
      <code>resolveId</code> catches <code>import … from 'vue'</code> before Vite finds Vue, and <code>load</code> answers
      a one-line module instead: whatever the page’s <code>load('vue')</code> gives. A module can’t know ahead which names
      it will be asked for, so <code>syntheticNamedExports</code> tells Rollup to read any name imported from it off that
      default.
    </p>
    <p>Then what’s installed, said in one file:</p>
    <CodeBlock :code="appJson" file="examples/stories/apps/feed/install/appJson.ts" />
    <p>And the plugin that does both, once the feed is built:</p>
    <CodeBlock :code="installApp" file="examples/stories/apps/feed/install/installApp.ts" />
    <p>
      It runs a second build in <code>closeBundle</code>: a library, one ES module, its styles in one
      <code>style.css</code> if it has any. Its aliases are the app’s, but for the shared ones, which would otherwise run
      Vue and Curlytail from source before <code>sharedModules</code> saw them. A build adds it to its plugins:
    </p>
    <CodeBlock :code="viteConfig" file="the feed’s build" :numbers="false" />
    <p>Build it, and <code>dist/curlytail/</code> holds the install:</p>
    <CodeBlock :code="appJsonFile" lang="json" file="dist/curlytail/app.json" :numbers="false" />
    <CodeBlock :code="builtEntry" file="dist/curlytail/studio/index.js" :numbers="false" />
    <Callout kind="why">
      <p>
        <code>version</code> is a hash of the files, not a number someone bumps. The same files are always the same version,
        so a studio can tell a new build from the one it has without anyone remembering to say so.
      </p>
    </Callout>
    <p>
      Last, the host must let the studio read it: any address, and never an old <code>app.json</code>. On Pages, a
      <code>_headers</code> file in <code>public/</code> says so:
    </p>
    <CodeBlock :code="headers" lang="sh" file="examples/stories/apps/feed/public/_headers" :numbers="false" />
  </Step>

  <Step :n="6" title="The feed reads what the studio publishes">
    <p>
      Deployed, the feed reads its widgets from the studio’s <code>/published/stories/</code>. In development it still reads
      its own, which <code>publish.ts</code> writes. The address is given to its build:
    </p>
    <CodeBlock :code="publishedBase" file="examples/stories/apps/feed/src/publishedBase.ts" />
    <CodeBlock :code="feedApp" lang="vue" file="examples/stories/apps/feed/src/App.vue (script)" :added="[5, 7, 8]" />
    <Callout kind="tip">
      <p>
        It takes the env as an argument, defaulting to <code>import.meta.env</code>, so a test can hand it any env without
        building anything.
      </p>
    </Callout>
  </Step>

  <Step :n="7" title="The studio opens an app by its address">
    <p>
      The studio no longer imports <code>stories-kit</code>: take it out of <code>apps/studio/package.json</code>. It reads
      the kit from the app instead, by the address its build installed it at. First, <code>app.json</code>, read as this
      studio reads it:
    </p>
    <CodeBlock :code="readAppJson" file="apps/studio/src/install/readAppJson.ts" />
    <p>
      Not a build’s manifest, an id the server couldn’t keep, a newer format: each is a sentence, never a throw. The address
      is typed by a person, and the app at the other end is someone else’s release. Then the import, in a file of its own so
      a test can stand in for it:
    </p>
    <CodeBlock :code="importEntry" file="apps/studio/src/install/importEntry.ts" />
    <CodeBlock :code="loadApp" file="apps/studio/src/install/loadApp.ts" />
    <ul>
      <li>
        <code>cache: 'no-store'</code>: <code>app.json</code> is read fresh every time, so a new build of the app is the one
        loaded.
      </li>
      <li>
        <code>shareModules()</code> runs <em>before</em> the import: the entry’s first line asks the page for Curlytail, and
        it must be there to answer.
      </li>
      <li>An entry whose default has no <code>kit</code> isn’t one: say so.</li>
    </ul>
  </Step>

  <Step :n="8" title="Start from what’s published, and publish">
    <p>
      The entry’s widgets are where an app starts. Once the studio has published, what’s published is newer, so the studio
      opens that, read exactly as the app reads it:
    </p>
    <CodeBlock :code="publishedWidgets" file="apps/studio/src/install/publishedWidgets.ts" />
    <p>Publishing is chapter 10’s files, sent to the server one at a time:</p>
    <CodeBlock :code="publishLibrary" file="apps/studio/src/server.ts" />
    <p>And the studio’s page: an address box, the editor from chapter 12, and Publish.</p>
    <CodeBlock :code="studioScript" lang="vue" file="apps/studio/src/App.vue (script)" />
    <CodeBlock :code="studioTemplate" lang="vue" file="apps/studio/src/App.vue (template)" />
    <Callout kind="why">
      <p>
        The editor is keyed by the app’s address and version, so loading another app, or a new build of this one, starts a
        fresh studio with nothing to undo into an older kit. The kit sits in a <code>shallowRef</code>, as in chapter 12:
        its blocks are components, which must never be made reactive.
      </p>
    </Callout>
  </Step>

  <Step :n="9" title="Run the whole loop">
    <CodeBlock :code="run" lang="sh" file="terminal" :numbers="false" />
    <CodeBlock :code="runOut" lang="sh" file="what it says" :numbers="false" />
    <p>
      It builds your feed as it would be deployed, its kit installed and <code>VITE_PUBLISHED</code> pointing at the studio,
      and serves it on 5311. Then it starts your studio on 5310, built knowing the feed’s address, with your server answering
      <code>/api/</code> and <code>/published/</code> (it keeps what’s published in the tutorial’s <code>.live/</code>).
    </p>
    <p>
      Open the feed first: the library didn’t load, as nothing’s published yet. Open the studio: it has loaded the feed’s
      kit, and says it starts from the kit’s own widgets. Click a headline, make it a caption, and Publish. Reload the
      feed. Reload the studio: it now starts from what’s published.
    </p>
    <Callout kind="tip">
      <p>
        Open the network tab on the feed and reload twice: <code>index.json</code> is asked each time, a widget file is not.
        Edit one widget, publish, and only that widget’s file has a new name.
      </p>
    </Callout>
  </Step>

  <Step :n="10" title="Going live">
    <p>
      Deployed, the two are two sites. The feed is a static site of its own, built with the studio’s address, its install in
      <code>dist/curlytail/</code>. The studio is a static page too, with its server run as a Pages Function for only the
      paths that need it, over a bucket for storage, the whole address behind a login but for <code>/published/</code>:
    </p>
    <CodeBlock :code="deploy" lang="sh" file="terminal" :numbers="false" />
    <CodeBlock :code="routes" lang="json" file="apps/studio/public/_routes.json" :numbers="false" />
    <CodeBlock :code="pagesFunction" file="the shape of the studio’s Function" :numbers="false" />
    <p>
      The studio is built with <code>VITE_APP_ADDRESS</code>, the feed’s install, which its <code>App.vue</code> opens
      first; the feed is built with <code>VITE_PUBLISHED</code>, the studio’s <code>/published/stories/</code>. Each site is
      built knowing the other’s address, and neither imports the other.
    </p>
    <Callout kind="tip" title="Lighter than the real one">
      <p>
        Your repo’s versions go further. The studio remembers the address you typed (and works when storage is off). The
        server answers <code>/api/health</code>, and its Cloudflare entry (<code>@curlytail/server/cloudflare</code>) checks
        Access’s signed token and keeps each preview’s files in its own folder. The install’s plugin reads each shared
        module’s names as it builds, rather than leaving Rollup to. And <code>buildtools/deploy/</code> deploys both sites,
        their previews, and checks each from outside afterwards: the install answers, <code>/api/</code> asks for a login,
        <code>/published/</code> doesn’t.
      </p>
    </Callout>
    <p>
      One thing is still slow: change the kit, and <code>npm run app live</code> must build the feed again before the
      studio sees it. Making the loop run as you work, from your own repo, with the server in Node and the install a
      module any app can add, is <a href="#/chapter/local">chapter 14</a>.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="13" />
  <SolutionPeek
    :milestone="13"
    :files="[
      'packages/server/src/routes/published.ts',
      'packages/server/src/handler.ts',
      'packages/core/src/sharedModules.ts',
      'packages/core/src/shared.ts',
      'examples/stories/packages/kit/src/studio.ts',
      'examples/stories/apps/feed/install/sharedModules.ts',
      'examples/stories/apps/feed/install/appJson.ts',
      'examples/stories/apps/feed/install/installApp.ts',
      'examples/stories/apps/feed/src/publishedBase.ts',
      'apps/studio/src/install/readAppJson.ts',
      'apps/studio/src/install/loadApp.ts',
      'apps/studio/src/install/publishedWidgets.ts',
      'apps/studio/src/server.ts',
      'apps/studio/src/App.vue',
    ]"
  />
  <CompareReal :files="compareCore" />
  <CompareReal :files="compareServer" root="packages/server/src" />
  <CompareReal :files="compareBuilds" root="packages/modules/app-builds/src" />
  <CheckYourself :questions="questions" />
</template>
