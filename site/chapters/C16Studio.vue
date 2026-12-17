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
import C16Module from './parts/C16Module.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 16's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(16, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const kitTour = [
  {
    ticket: '#33',
    title: 'A few tags in a Text',
    text: 'A <code>Text</code> with <code>html</code> draws <code>&lt;em&gt;</code>, <code>&lt;strong&gt;</code> and links of its text, cleaned by an instance of DOMPurify of Curlytail’s own. Every other tag is unwrapped to its words, a script goes with what’s in it, and plain text never downloads the cleaner.',
    code: `{ "id": "lede", "type": "Text", "props": { "html": true }, "bind": { "text": "story.lede" } }
// "Rail strike <em>called off</em>": the em drawn, an <img onerror> never`,
  },
  {
    ticket: '#34',
    title: 'A kit’s own blocks, and regions',
    text: '<code>defineBlock</code> checks a block as <code>createKit</code> now checks every one, and throws a sentence for a key a block hasn’t. A block brings its own tokens and events. <code>createRegionBlock</code> is a spot on an app’s page that takes only what it accepts.',
    code: `export const quoteBlock = defineBlock({ ...quoteSpec, component: Quote })   // tokens: quote-size
createRegionBlock({ type: 'PageSpot', accepts: ['Text', 'Image'], max: 2 })`,
  },
  {
    ticket: '#35, #36',
    title: 'Components',
    text: 'A definition of <code>kind: \'component\'</code> declares props where a widget has a match. A widget uses it as a block whose type is its id, and inside it reads <code>props.*</code>. Its props are checked at each use, and it has variants of its own, picked by the width of its own root.',
    code: `{ "kind": "component", "id": "section-header",
  "props": { "title": { "type": "string" }, "kicker": { "type": "string" } },
  "root": { "id": "root", "type": "Stack", "children": [/* …bind: { text: 'props.title' }… */] } }

{ "id": "head", "type": "section-header", "props": { "kicker": "Featured" }, "bind": { "title": "product.title" } }`,
  },
  {
    ticket: '#39',
    title: 'A widget’s own data',
    text: 'A widget can fetch: a URL typed with <code>{{paths}}</code> into the data, asked through the kit’s own <code>fetch</code> when it gives one, read as <code>fetch.scores.data</code>, <code>.loading</code> and <code>.failed</code>, asked again <code>every</code> so many seconds while it’s drawn, and one request shared by every widget asking at once.',
    code: `"fetch": { "scores": { "url": "https://api.example.com/scores?team={{entry.team}}", "every": 60 } }`,
  },
  {
    ticket: '#43',
    title: 'Icons',
    text: '<code>@curlytail/core/icon</code> is an entry of its own, so only an app that draws icons loads them. An icon comes by name from the kit’s set, a pinned Lucide, Tabler or Phosphor, or an address, and a library can map names or bring its own SVGs, every one cleaned.',
    code: `import { iconBlock } from '@curlytail/core/icon'
{ "id": "like", "type": "Icon", "props": { "name": "heart", "label": "Like" } }`,
  },
  {
    ticket: '#49',
    title: 'The kit as JSON',
    text: 'A studio can’t run every build of an app out there, but it can read what each could draw. <code>kitManifest</code> writes a kit as JSON, its build keeps it, and <code>manifestIssues</code> says what a widget asks that a build hasn’t got: a block, a prop, a newer format.',
    code: `kitManifest(kit)   // { version: 1, id, blocks, sources, tokens, readers, formats: { definition: 2 } }
kitStamp(kit)      // its hash: the same until any of that changes`,
  },
]

const editorTour = [
  {
    ticket: '#80',
    title: 'One state, whole',
    text: 'Chapter 12’s state grows into the whole studio’s: the open widget a JSON document that <code>apply</code> and typing both change, a burst of typing one undo step, the node picked and hovered, the panels’ docks, the widgets marked changed, and the issues, errors and warnings apart, each picking its node.',
  },
  {
    ticket: '#81, #82',
    title: 'The canvas, and who’s reading',
    text: 'The open widget drawn on every sample its match takes, as artboards side by side, at a width, light or dark, or bent into edge cases (long text, fields missing, lists empty), zoomed about the pointer. Who’s reading is the app’s context, changed from a popover; in Try, a tap runs past the kit’s guard and is logged, never run.',
  },
  {
    ticket: '#83, #84',
    title: 'The shell, plugins, the palette and the tour',
    text: 'The canvas fills the window, with bars floating round it that fold a step at a time as it narrows, and docks for the panels, a sheet on a phone. A <strong>plugin</strong> adds panels, bar items, ⌘K commands, shortcuts and tour steps, and is checked as a module is.',
  },
  {
    ticket: '#85',
    title: 'Theme and Icons',
    text: 'A library’s look for every widget, or one widget’s own vars, set over the kit’s tokens with undo, a colour’s light and dark halves apart; and where its icons come from, each mapped or given an SVG of its own.',
  },
  {
    ticket: '#86, #87',
    title: 'Match fields and variants',
    text: 'When a widget draws, edited as rules on the data that read back as a sentence (“Data whose type is video”), each saying how many samples it takes. Variants added, named and ordered, each a size, a width and a rule; pin one, and the Props panel edits its overrides.',
  },
  {
    ticket: '#88',
    title: 'A component’s props, and fetches',
    text: 'A component’s props edited from the bottom bar, renaming one renaming every binding that reads it; a widget’s fetches in a Data tab, tried live, the answer listed as paths to bind.',
  },
  {
    ticket: '#92',
    title: '&lt;CurlytailStudio&gt;',
    text: 'All of it as one component, for the studio or any app: <code>v-model</code>s for what’s edited, and the app’s own in slots.',
    code: `<CurlytailStudio :kit="kit" :samples="samples" :plugins="plugins"
  v-model:widgets="widgets" v-model:vars="vars" v-model:icons="icons" v-model:selected-id="open" />`,
  },
]

const folders = `workspace/
  packages/
    server/src/modules/           a module's server part, mounted: its routes, what it publishes, its services
    server/src/store/moduleStore  the store as a module sees it: its own folders
    editor/src/host/              ./host: defineModule, the host's context, services, parts by place
    studio/src/                   @curlytail/studio: createStudioApp, createHost, the router, the frame, the pages
    modules/notes/src/            your first module: studio.ts and server.ts
  apps/studio/
    src/main.ts                   createStudioApp(...).mount('#studio')
    src/modules.ts                the modules' studio parts
    server/modules.ts             the same modules' server parts`

const serverModuleShape = `// A module's server part: a name, and any of the rest.
interface ServerModule {
  name: string                                          // lowercase letters, digits and dashes: its /api/<name>/
  routes?(router: ModuleRouter, context): void          // under /api/<name>/, behind the studio's lock
  published?(router: ModuleRouter, context): void       // under /published/, open to any app
  provides?: Record<string, unknown>                    // services, for other modules: context.service(name)
}`
const places = lines('packages/server/src/store/places.ts', 14)
const moduleStore = lines('packages/server/src/store/moduleStore.ts')
const mountModules = lines('packages/server/src/modules/mountModules.ts')
const handlerModules = `export function createHandler({ auth, origins = [], modules = [] }) {
  const router = createRouter()
  const mounted = checkedModules(modules)
  const context = moduleContext(mounted)
  // …
  mountPublished(router, mounted, context)   // first: /published/* takes everything after it
  uploadedRoutes(router)
  publishedRoutes(router)
  // …the server's own…
  mountRoutes(router, mounted, context)      // last: a module's own paths never shadow the server's`

const studioModuleShape = `// A module's studio part: a name, and any of the rest.
interface StudioModule {
  name: string
  pages?: { path, name, component: () => import('…'), tab?: { label } }[]
  parts?: Record<string, () => import('…')>       // drawn in the studio's own pages, by place
  provides?: (host) => Record<string, unknown>    // services: host.service(name)
  setup?: (host) => void                          // once every module's services are made
  settings?, routes?, plugin?                     // a Settings section, its routes as data, an editor plugin
}`
const defineModule = lines('packages/editor/src/host/defineModule.ts')
const host = lines('packages/editor/src/host/host.ts')
const services = lines('packages/editor/src/host/services.ts')
const madeOnce = lines('packages/editor/src/host/madeOnce.ts')
const moduleParts = lines('packages/editor/src/host/moduleParts.ts')
const partsVue = lines('packages/editor/src/host/ModuleParts.vue')
const hostIndex = lines('packages/editor/src/host/index.ts')
const editorPackage = lines('packages/editor/package.json')

const clientRequests = lines('packages/sdk/src/client/client.ts', 14, 20)
const createHost = lines('packages/studio/src/host/createHost.ts')
const router = lines('packages/studio/src/router/router.ts')
const createStudioApp = lines('packages/studio/src/createStudioApp.ts')
const libraryTabs = lines('packages/studio/src/frame/libraryTabs.ts')
const frame = lines('packages/studio/src/frame/StudioFrame.vue', 1, 29)
const studioPackage = lines('packages/studio/package.json')

const notesServer = lines('packages/modules/notes/src/server.ts')
const notesService = lines('packages/modules/notes/src/notesService.ts')
const notesStudio = lines('packages/modules/notes/src/studio.ts')
const notesPackage = lines('packages/modules/notes/package.json')
const notesPage = lines('packages/modules/notes/src/NotesPage.vue', 1, 30)

const main = lines('apps/studio/src/main.ts')
const studioModules = lines('apps/studio/src/modules.ts')
const serverModules = lines('apps/studio/server/modules.ts')
const devServer = `// apps/studio/vite.config.ts: the dev server mounts the same modules the deployed Function does.
const { curlytailServer } = await server.ssrLoadModule('@curlytail/server/node')
const { serverModules } = await server.ssrLoadModule('./functions/[[path]].ts')
curlytailServer({ folder, modules: serverModules }).configureServer(server)`
const pagesFunction = `// apps/studio/functions/[[path]].ts: the studio's server on Cloudflare Pages
export const serverModules: ServerModule[] = []
export const onRequest = cloudflarePages({ modules: serverModules })

// Deployed, Cloudflare Access is the lock; under wrangler pages dev, what's addressed to this machine is let in too.
const accessOrThisMachine = anyOf(localOnly, cloudflareAccess({ teamDomain: …, audience: … }))`
const run = `npm run app local -- --solution
# http://localhost:5310: make a library called Stories, open its Notes tab, write, Save
curl http://localhost:5310/api/notes/stories    # {"text":"…"}`

const studioTour = [
  {
    ticket: '#90, #91',
    title: 'The page frame, and a library kept in step',
    text: 'Every page, the studio’s or a module’s, is an <code>AppPage</code>: crumbs, a title, its actions in the header’s place for them. A library’s drafts, look, layouts and icons are each <code>useSynced</code>: loaded through the client, saved once after a pause with its revision, saved at once as the page is hidden, a save someone beat you to said in a sentence with your copy kept.',
  },
  {
    ticket: '#96',
    title: 'Home, New library, the overview',
    text: 'Home lists every library from one summary the server makes, each drawn by its first widget, with each module’s <code>library-card</code> part. New library makes its id from its name and refuses one taken in a sentence. A library’s overview draws each draft as a card that opens the editor.',
  },
  {
    ticket: '#97',
    title: 'Theme and Samples pages',
    text: 'A library’s look edited beside its widgets drawn in it, and its own fonts uploaded; its samples read again from its feeds as the page opens, a feed that fails saying why.',
  },
  {
    ticket: '#98',
    title: 'Settings, and the API page',
    text: 'The studio’s name, welcome and accent; each module’s <code>settings</code> part saved under its name; libraries deleted in the last 30 days, with Restore. Settings → API lists every route the server answers, and each module’s, with a request to copy.',
  },
  {
    ticket: '#72',
    title: 'The Cloudflare host, and local access',
    text: 'The studio’s server as a Pages Function: its modules mounted once an isolate, a store for each request, keeping to <code>STUDIO_FOLDER</code> of a shared bucket. Cloudflare Access is the lock; <code>anyOf(localOnly, …)</code> lets in what <code>wrangler pages dev</code> serves on your machine.',
  },
  {
    ticket: '#99',
    title: 'apps/studio, the real studio',
    text: 'The chapter-13 page is gone. <code>apps/studio</code> is <code>createStudioApp</code> with the modules <code>src/modules.ts</code> lists and the app at <code>VITE_APP_ADDRESS</code> built in, its server the same modules in <code>functions/[[path]].ts</code>, and a check that keeps the two lists naming the same modules.',
  },
  {
    ticket: '#156',
    title: 'The feed preview',
    text: 'The header’s phone button opens the library’s app, or the studio’s feed, in a phone or a tablet, upright or on its side, Live or Preview.',
  },
  {
    ticket: '#155',
    title: 'The whole loop, tested',
    text: 'One test in Chromium runs the stories feed’s dev server and the studio’s, loads the feed’s kit, edits a prop, saves, publishes through the studio’s server, and sees the feed draw it: chapter 13’s loop, held by CI.',
  },
]

const files = [
  { path: 'packages/server/src/modules/mountModules.ts', change: 'new', note: 'checked, context, mounted' },
  { path: 'packages/server/src/store/moduleStore.ts', change: 'new' },
  { path: 'packages/server/src/store/places.ts', change: 'edit', note: "a module's folders" },
  { path: 'packages/server/src/handler.ts', change: 'edit', note: 'modules' },
  { path: 'packages/server/src/node/devServer.ts', change: 'edit', note: 'modules' },
  { path: 'packages/sdk/src/client/client.ts', change: 'edit', note: 'requests, for a module' },
  { path: 'packages/editor/package.json', change: 'edit', note: './host' },
  { path: 'packages/editor/src/index.ts', change: 'edit', note: 'ModuleParts, moduleParts, createServices' },
  { path: 'packages/editor/src/host/index.ts', change: 'new', note: './host' },
  { path: 'packages/editor/src/host/defineModule.ts', change: 'new' },
  { path: 'packages/editor/src/host/host.ts', change: 'new', note: 'provideHost, useHost' },
  { path: 'packages/editor/src/host/services.ts', change: 'new' },
  { path: 'packages/editor/src/host/madeOnce.ts', change: 'new' },
  { path: 'packages/editor/src/host/moduleParts.ts', change: 'new' },
  { path: 'packages/editor/src/host/ModuleParts.vue', change: 'new' },
  { path: 'packages/studio/package.json', change: 'new', note: '@curlytail/studio' },
  { path: 'packages/studio/src/index.ts', change: 'new' },
  { path: 'packages/studio/src/createStudioApp.ts', change: 'new' },
  { path: 'packages/studio/src/host/createHost.ts', change: 'new' },
  { path: 'packages/studio/src/router/router.ts', change: 'new' },
  { path: 'packages/studio/src/frame/StudioFrame.vue', change: 'new' },
  { path: 'packages/studio/src/frame/libraryTabs.ts', change: 'new' },
  { path: 'packages/studio/src/pages/HomePage.vue', change: 'new' },
  { path: 'packages/studio/src/pages/DashboardPage.vue', change: 'new' },
  { path: 'packages/studio/src/pages/EditorPage.vue', change: 'new', note: 'chapter 13’s page, moved' },
  { path: 'packages/studio/src/pages/publish.ts', change: 'new' },
  { path: 'packages/modules/notes/package.json', change: 'new', note: '@curlytail/notes' },
  { path: 'packages/modules/notes/src/server.ts', change: 'new' },
  { path: 'packages/modules/notes/src/studio.ts', change: 'new' },
  { path: 'packages/modules/notes/src/notesService.ts', change: 'new' },
  { path: 'packages/modules/notes/src/NotesPage.vue', change: 'new' },
  { path: 'packages/modules/notes/src/NotesLine.vue', change: 'new' },
  { path: 'apps/studio/src/main.ts', change: 'edit', note: 'createStudioApp' },
  { path: 'apps/studio/src/modules.ts', change: 'new' },
  { path: 'apps/studio/src/install/builtInApp.ts', change: 'new' },
  { path: 'apps/studio/server/modules.ts', change: 'new' },
  { path: 'apps/studio/src/App.vue', change: 'edit', note: 'gone' },
]

const tasks = [
  {
    id: 'studio-server-modules',
    text: 'Give <code>createHandler</code> its <code>modules</code>: each one’s name checked, its <code>published</code> mounted first and its <code>routes</code> last, each answer handed a store kept to its own folders, and its <code>provides</code> reached through <code>context.service</code>.',
    hint: 'Your repo has this already, in <code>packages/server/src/modules/</code>: read it, then close it and write it again.',
  },
  {
    id: 'studio-define-module',
    text: 'Add <code>./host</code> to the editor: <code>defineModule</code> throwing its two sentences, <code>provideHost</code> and <code>useHost</code>, <code>madeOnce</code>, <code>createServices</code> and <code>moduleParts</code>.',
  },
  {
    id: 'studio-host',
    text: 'Write <code>createHost</code>: the client, the libraries, the app read once, every module’s <code>provides</code> added before any <code>setup</code> runs, and <code>partsAt</code>.',
    hint: 'The finish line lists the setup module before the one it reaches. If its setup runs as it’s added, it finds nothing.',
  },
  {
    id: 'studio-app',
    text: 'Make <code>@curlytail/studio</code>: the router with each module’s pages and a page named like the studio’s own refused, <code>createStudioApp</code>, the frame with a library’s tabs, and Home, the overview and the editor’s page.',
  },
  {
    id: 'studio-notes',
    text: 'Write a module of your own with both halves, a page and a server route, and list it in both of <code>apps/studio</code>’s lists. Run <code>npm run check 16</code>.',
    hint: 'Try it on a branch: the tests make up their own module, <code>pins</code>, so yours can be anything. The solution’s is <code>notes</code>.',
  },
]

const compareServer = [
  {
    path: 'handler.js',
    adds: [
      'The same <code>modules</code>: their routes under <code>/api/&lt;name&gt;/</code> behind the lock, what they publish open, and their services. The real one also has a module’s <code>settingsProblem</code> check its part of the settings, and its <code>summary</code> join every library’s.',
      'Your repo’s checks every module’s name before mounting anything: one named <code>libraries</code> would answer in the server’s place, and two named alike would answer each other’s paths. The prototype mounted whatever it was given.',
    ],
  },
]

const compareStudio = [
  {
    path: 'createStudioApp.js',
    adds: ['The same three things: the router, the host, the frame, with the host provided to every page.'],
  },
  {
    path: 'host/createHost.js',
    adds: [
      'A library’s own app, through the app module’s service, beside the one built in; <code>workspaceFor(library)</code>, everything a library is edited with, made once; branding, fonts and images; <code>feedFor</code> and <code>phoneFor</code>; and <code>pluginsFor</code>, each module’s plugin for the editor.',
      'Its <code>provides</code> and <code>setup</code> in two passes, as yours: what a setup asks of another module never depends on the order they’re listed in.',
    ],
  },
  {
    path: 'router.js',
    adds: [
      'Settings, the API page, a library’s Theme, Samples and Settings pages, and the editor at <code>/edit/&lt;library&gt;/&lt;widget&gt;</code>. Your repo refuses a module’s page named like one of these, in a sentence, where the prototype let it replace the studio’s.',
    ],
  },
]

const compareModule = [
  {
    path: 'studio.js',
    adds: ['A module’s studio part: a page with a <code>menu</code> entry shown only for a library’s own, and its service made from the host.'],
  },
  {
    path: 'server.js',
    adds: ['Its server part: routes, what it publishes open, and a service other modules reach. Each in a file of its own, so the studio’s page never bundles the server’s half.'],
  },
]

const questions = [
  {
    q: 'Why is a feature a module, rather than more of the studio?',
    a: 'So a studio can leave it out. The studio names no module: it runs the ones it’s given. A studio for a team that doesn’t ship apps lists no builds module; one that does lists it, and nothing else changes.',
  },
  {
    q: 'Why does a module have two halves, in two entries?',
    a: 'One runs in the studio’s page, the other in the server, on another machine. In two entries (<code>./studio</code>, <code>./server</code>), the page never bundles the server’s half and its secrets, and the server never loads Vue.',
  },
  {
    q: 'Why is each module’s API under <code>/api/&lt;name&gt;/</code>?',
    a: 'So two modules can never claim one path, nor a module one of the server’s. A name is checked once as the server starts: one the server answers itself, or two alike, is a programmer’s mistake, thrown as a sentence before any request comes.',
  },
  {
    q: 'Why does a module get a store kept to its own folders?',
    a: 'So a mistake in one module can’t touch another’s files, or the library’s own drafts. It reads the libraries, and writes only <code>libraries/&lt;id&gt;/modules/&lt;name&gt;/</code>, <code>modules/&lt;name&gt;/</code> and what a library publishes. Deleting the library still takes the module’s files with it: they’re in its folder.',
  },
  {
    q: 'Why are a module’s published routes mounted before the server’s own, and its API after?',
    a: 'The server’s <code>/published/*</code> answers everything under it, so a module’s published path must be found first. Under <code>/api/</code>, the server’s own come first, so no module can shadow them.',
  },
  {
    q: 'Why does one module reach another through a service, never an import?',
    a: 'An import would make one need the other: leave the second out and the first breaks. A service is asked for by name and may be nothing, so a module works with or without the other, and the layers hold: a module imports the foundation, never another module.',
  },
  {
    q: 'Why make every module’s services before running any module’s setup?',
    a: 'A setup may reach another module’s service. Run in one pass, a module listed first would find nothing from one listed after, and the order of a list would decide what works.',
  },
  {
    q: 'Why does <code>defineModule</code> throw for a key it doesn’t read?',
    a: 'A typo (<code>pgaes</code>) would otherwise be silently ignored, and the module would draw no page with no word why. A key the studio doesn’t read is always a programmer’s mistake, so it’s said at once, naming the key.',
  },
  {
    q: 'Why are a module’s pages and parts <code>() =&gt; import(…)</code>?',
    a: 'A studio may have many modules, each with pages nobody opens today. Loaded only as they’re drawn, they cost nothing until then, and the studio’s first page loads as fast with ten modules as with none.',
  },
  {
    q: 'Why does the host’s context never grow a key for a module?',
    a: 'It would then name the module, and a studio without that module would still carry its key. What’s a module’s is a service, reached by name, and always optional: the host stays the same shape whatever it runs.',
  },
  {
    q: 'Why can’t a module’s page be named <code>home</code>?',
    a: 'The router takes the last route of a name. A module named like the studio’s own page would quietly replace it, and every link to Home would open the module’s page. Refused as the studio starts, it’s found before anyone sees it.',
  },
  {
    q: 'Why does <code>apps/studio</code> list its modules twice?',
    a: 'Once for the page, once for the server: they run in different places and are built apart. Your repo keeps a check that the two lists name the same modules, so a module is never half there.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Chapter 15’s studio keeps its work, but it’s still one page: an app’s address, a tiny editor, a button to publish.
      Every feature you’d add, it would grow by; a team that didn’t want one couldn’t leave it out. And the kit it edits
      draws only what chapter 9 could: no components, no data of a widget’s own, no icons.
    </p>
  </Callout>

  <p>
    This chapter is milestone 4: the whole studio. It’s three things. <strong>The kit grows</strong>: inline HTML, a
    kit’s own blocks, components, fetched data, icons, the kit as JSON. <strong>The editor grows up</strong>: chapter
    12’s tiny one becomes <code>&lt;CurlytailStudio&gt;</code>, a canvas, panels and plugins. And <strong>the studio
    becomes an app</strong> of pages, built of <strong>modules</strong>: each a feature a studio can leave out, with a
    half in the page and a half in the server. Your repo has all of it. Here you’ll read the first two, and build the
    heart of the third: modules, the host they’re given, and <code>createStudioApp</code>.
  </p>

  <C16Module />

  <h2>The kit grows</h2>
  <p>
    Each of these is core, and each is a ticket of its own in your repo, with its tests. None of it changes what a
    widget is: a tree of nodes, a kit that draws them.
  </p>
  <div class="c16-tour">
    <article v-for="item in kitTour" :key="item.ticket" class="c16-tour-item">
      <h4 class="c16-tour-title"><span class="c16-tour-ticket">{{ item.ticket }}</span> <span v-html="item.title" /></h4>
      <p class="c16-tour-text" v-html="item.text" />
      <CodeBlock v-if="item.code" :code="item.code" lang="js" :file="item.ticket" :numbers="false" />
    </article>
  </div>
  <Callout kind="why" title="Why a cleaner of Curlytail’s own">
    <p>
      DOMPurify keeps its hooks on the instance. Curlytail’s hook (a link keeps only an <code>href</code> on a safe
      scheme) on the app’s own DOMPurify would change what the app cleans everywhere else. An instance of its own leaves
      the app’s as it was.
    </p>
  </Callout>

  <h2>The editor grows up</h2>
  <p>
    Chapter 12’s editor was one state and three panels. Your repo’s is a studio a designer can work in all day. It’s
    still one state, and every edit still goes through <code>apply</code>.
  </p>
  <div class="c16-tour">
    <article v-for="item in editorTour" :key="item.ticket" class="c16-tour-item">
      <h4 class="c16-tour-title"><span class="c16-tour-ticket">{{ item.ticket }}</span> <span v-html="item.title" /></h4>
      <p class="c16-tour-text" v-html="item.text" />
      <CodeBlock v-if="item.code" :code="item.code" lang="vue" :file="item.ticket" :numbers="false" />
    </article>
  </div>
  <Callout kind="tip">
    <p>
      The editor draws with <code>@curlytail/pegboard</code>, the UI kit: the canvas’s frames, the docks, the palette,
      the issue list. Pegboard knows nothing of Curlytail, so a panel is pegboard’s, and what it edits is the editor’s.
    </p>
  </Callout>

  <h2>Build it: the studio as an app</h2>

  <Step :n="1" title="The new folders">
    <p>
      The server learns to mount modules. The editor gets a second entry, <code>./host</code>: everything a module needs
      from a studio and nothing of the editor. A new package, <code>@curlytail/studio</code>, is the studio as an app.
      And your first module sits in <code>packages/modules/</code>, beside the builds module.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="A module’s server part">
    <p>The server takes a list of modules, each an object. Only its name is required:</p>
    <CodeBlock :code="serverModuleShape" lang="ts" file="the shape" :numbers="false" />
    <p>
      A module writes only its own files. A library’s are under its folder, so deleting the library takes them with it;
      the studio’s are beside the libraries:
    </p>
    <CodeBlock :code="places" file="packages/server/src/store/places.ts" :numbers="false" />
    <CodeBlock :code="moduleStore" file="packages/server/src/store/moduleStore.ts" />
    <p>Then mounting: the names checked, the services gathered, and each route handed that store.</p>
    <CodeBlock :code="mountModules" file="packages/server/src/modules/mountModules.ts" />
    <ul>
      <li>
        <code>OWN_NAMES</code> is read from the sdk’s <code>PATHS</code>: <code>libraries</code>, <code>settings</code>,
        <code>health</code>… A module named for one would answer in the server’s place.
      </li>
      <li>
        <code>scopedRouter</code> is the router a module sees: its paths under its base, and every answer given
        <code>moduleStore</code>, never the whole store.
      </li>
      <li><code>moduleContext</code> is every module’s <code>provides</code>, by name: one module reaches another only this way.</li>
    </ul>
    <CodeBlock :code="handlerModules" file="packages/server/src/handler.ts" :numbers="false" />
    <Callout kind="why">
      <p>
        The server’s <code>/published/*</code> answers anything under it, so a module’s published path is mounted first
        or never found. Under <code>/api/</code> it’s the other way: the server’s own first, so no module can shadow them.
      </p>
    </Callout>
    <p>
      <code>curlytailServer</code> passes <code>modules</code> on, so the dev server mounts what the deployed one does.
      Tick the module off at the top of this page: its routes are gone, and the same request is a 404.
    </p>
  </Step>

  <Step :n="3" title="A module’s studio part">
    <p>The other half runs in the page. It’s an object too, checked as it’s made:</p>
    <CodeBlock :code="studioModuleShape" lang="ts" file="the shape" :numbers="false" />
    <CodeBlock :code="defineModule" file="packages/editor/src/host/defineModule.ts" />
    <Callout kind="why" title="Why markRaw">
      <p>
        A module holds components and functions. Made reactive (put in a <code>ref</code>, handed to a page), Vue would
        wrap every one in a proxy. <code>markRaw</code> says never.
      </p>
    </Callout>
    <p>Pages and parts reach the studio through the host, provided once to the whole app:</p>
    <CodeBlock :code="host" file="packages/editor/src/host/host.ts" />
    <p>Services are each module’s <code>provides</code>, by name. A page asks for one and may get nothing:</p>
    <CodeBlock :code="services" file="packages/editor/src/host/services.ts" />
    <p>
      A <strong>part</strong> is what a module draws in the studio’s own pages, at a <em>place</em>
      (<code>library-card</code>, <code>library-overview</code>). Each is loaded only as it’s drawn, and made once:
    </p>
    <CodeBlock :code="madeOnce" file="packages/editor/src/host/madeOnce.ts" />
    <CodeBlock :code="moduleParts" file="packages/editor/src/host/moduleParts.ts" />
    <CodeBlock :code="partsVue" lang="vue" file="packages/editor/src/host/ModuleParts.vue" />
    <p>A page of the studio’s says where; the studio never knows what’s drawn there:</p>
    <CodeBlock code='<ModuleParts place="library-overview" :library="library" />' lang="vue" file="a studio page" :numbers="false" />
    <p>And the entry, of its own, so a module’s services import nothing of the editor:</p>
    <CodeBlock :code="hostIndex" file="packages/editor/src/host/index.ts" />
    <CodeBlock :code="editorPackage" lang="json" file="packages/editor/package.json" />
  </Step>

  <Step :n="4" title="The host">
    <p>
      The host is the studio’s context: what every page and every module’s part is given. The server’s client and its
      libraries, the app built in, read once, and every module’s services and parts.
    </p>
    <CodeBlock :code="createHost" file="packages/studio/src/host/createHost.ts" />
    <Callout kind="why" title="Why two passes">
      <p>
        A module’s <code>setup</code> may ask for another’s service. Run as each module is added, a module listed first
        would find nothing from one listed after. All the services first, then every setup: the order of the list never
        decides what works.
      </p>
    </Callout>
    <p>
      A module’s own client is made over the studio’s requests, so its requests are sent as the studio’s are, with the
      same headers. <code>createClient</code> hands them out:
    </p>
    <CodeBlock :code="clientRequests" file="packages/sdk/src/client/client.ts" :numbers="false" :added="[2, 3, 7]" />
  </Step>

  <Step :n="5" title="createStudioApp">
    <p>
      The studio’s pages, and each module’s. The router names no module; it takes their pages from the list, and refuses
      one that would take a page of the studio’s own:
    </p>
    <CodeBlock :code="router" file="packages/studio/src/router/router.ts" />
    <CodeBlock :code="createStudioApp" file="packages/studio/src/createStudioApp.ts" />
    <p>A library’s tabs are its overview, its widgets, and each module page that asks for one:</p>
    <CodeBlock :code="libraryTabs" file="packages/studio/src/frame/libraryTabs.ts" />
    <CodeBlock :code="frame" lang="vue" file="packages/studio/src/frame/StudioFrame.vue" :numbers="false" />
    <CodeBlock :code="studioPackage" lang="json" file="packages/studio/package.json" />
    <p>
      The pages are short. Home lists the libraries and makes one; the overview counts its drafts and draws the modules’
      <code>library-overview</code> parts; the editor’s page is chapter 13’s, moved: the app the host read, the library’s
      drafts through the client, <code>&lt;CurlytailStudio&gt;</code>, Save and Publish.
    </p>
    <Callout kind="why" title="Why the studio is a package, and apps/studio so small">
      <p>
        A team deploys its own studio: its modules, its app, its address. The studio is a package they install, and
        <code>apps/studio</code> is one such deploy: three lines and two lists. The studio itself never knows which
        modules it runs.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="Your first module">
    <p>
      Notes for each library: a tab to write them in, their first line on the overview, kept by the server with the
      library. Two halves, two entries:
    </p>
    <CodeBlock :code="notesPackage" lang="json" file="packages/modules/notes/package.json" />
    <CodeBlock :code="notesServer" file="packages/modules/notes/src/server.ts" />
    <p>
      <code>knownLibrary</code> is chapter 15’s: a library that isn’t there is a 404 in a sentence. The store is the
      module’s, so <code>library(id)</code> is <code>libraries/&lt;id&gt;/modules/notes/</code>, and no other.
    </p>
    <CodeBlock :code="notesService" file="packages/modules/notes/src/notesService.ts" />
    <CodeBlock :code="notesStudio" file="packages/modules/notes/src/studio.ts" />
    <CodeBlock :code="notesPage" lang="vue" file="packages/modules/notes/src/NotesPage.vue" :numbers="false" />
    <Callout kind="tip">
      <p>
        The page asks for its service by name, as any other module would. Another module wanting a library’s notes asks
        <code>host.service('notes')</code>, and works on, with nothing, in a studio without them.
      </p>
    </Callout>
  </Step>

  <Step :n="7" title="apps/studio, the real studio">
    <p>Chapter 13’s <code>App.vue</code> goes. The app is now this:</p>
    <CodeBlock :code="main" file="apps/studio/src/main.ts" />
    <CodeBlock :code="studioModules" file="apps/studio/src/modules.ts" />
    <CodeBlock :code="serverModules" file="apps/studio/server/modules.ts" />
    <p>Your repo keeps the server’s list in its Pages Function, and its dev server mounts the same list:</p>
    <CodeBlock :code="pagesFunction" lang="ts" file="apps/studio/functions/[[path]].ts" :numbers="false" />
    <CodeBlock :code="devServer" lang="ts" file="apps/studio/vite.config.ts" :numbers="false" />
    <p>The tutorial runs it the same way: it mounts whichever of the two lists your tree has. Try the solution’s:</p>
    <CodeBlock :code="run" lang="sh" file="terminal" :numbers="false" />
  </Step>

  <Step :n="8" title="What else your repo’s studio has">
    <p>The same host and modules, with every page a studio needs. Each is a ticket of its own:</p>
    <div class="c16-tour">
      <article v-for="item in studioTour" :key="item.ticket" class="c16-tour-item">
        <h4 class="c16-tour-title"><span class="c16-tour-ticket">{{ item.ticket }}</span> {{ item.title }}</h4>
        <p class="c16-tour-text" v-html="item.text" />
      </article>
    </div>
    <Callout kind="tip" title="Lighter than the real one">
      <p>
        Your repo’s host carries a library’s own app through the app module’s service, <code>workspaceFor(library)</code>
        (its kit, template, samples and look, made once), branding, fonts and images, and each module’s editor plugin.
        Its server modules add a <code>settingsProblem</code>, checking their part of the settings, and a
        <code>summary</code> of each library for Home. Its modules’ pages say where they sit in a library’s tabs and menu,
        and which fill the window.
      </p>
    </Callout>
    <Callout kind="why" title="Where your repo goes past the prototype">
      <ul>
        <li>Every server module’s name is checked before anything is mounted: one the server answers itself, or two alike, is refused in a sentence.</li>
        <li>A module’s page named like one of the studio’s own is refused, where the prototype let it replace the studio’s.</li>
        <li><code>useSynced</code> saves a change still waiting the moment the page is hidden, so a closed tab never loses it.</li>
        <li>The Cloudflare host makes its routes once an isolate, and a store for each request.</li>
        <li>The whole loop runs in a real browser in CI: a change made in the studio is seen drawn by the feed.</li>
      </ul>
    </Callout>
    <p>
      That’s milestone 4. The studio is an app of modules, and the rest of your repo’s milestones are modules too:
      releases, layouts, the inspector, webviews. Each is a package with two halves, listed in <code>apps/studio</code>
      twice. The first two, with what core learns for them, are <a href="#/chapter/layouts">chapter 17</a>.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="16" />
  <SolutionPeek
    :milestone="16"
    :files="[
      'packages/server/src/modules/mountModules.ts',
      'packages/server/src/store/moduleStore.ts',
      'packages/editor/src/host/defineModule.ts',
      'packages/editor/src/host/moduleParts.ts',
      'packages/studio/src/host/createHost.ts',
      'packages/studio/src/router/router.ts',
      'packages/studio/src/pages/EditorPage.vue',
      'packages/modules/notes/src/server.ts',
      'packages/modules/notes/src/studio.ts',
    ]"
  />
  <CompareReal :files="compareServer" root="packages/server/src" />
  <CompareReal :files="compareStudio" root="packages/workspace/src" />
  <CompareReal :files="compareModule" root="packages/modules/extensions/src" />
  <CheckYourself :questions="questions" />
</template>

<style scoped>
.c16-tour {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.c16-tour-item {
  min-width: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c16-tour-title {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
}
.c16-tour-ticket {
  margin-right: 0.35rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 700;
}
.c16-tour-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}
.c16-tour-item :deep(pre) {
  margin-bottom: 0;
}
</style>
