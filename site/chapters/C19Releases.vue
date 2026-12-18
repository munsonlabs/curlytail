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
import C19Channels from './parts/C19Channels.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 19's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(19, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/packages/
  modules/releases/                   @curlytail/releases, a module like notes
    src/server.ts                     ./server: its server part
    src/server/publication.ts         what may be released
    src/server/releases.ts            each publish the next release, written once
    src/server/described.ts           what changed since the one before
    src/server/deploying.ts           Live and Preview, pointed at a release
    src/server/routes.ts              /api/releases/<library>
  sdk/src/api/api.ts                  CHANNEL_FILES, which file is which channel
  server/src/store/                   oneAtATime, for a module's changes too
  server/src/routes/published.ts      a release's files cached for good`

const before = `published/news/index.json                 written over by every Publish
published/news/widgets/card.k3x9a.json`
const after = `published/news/versions/1/index.json      release 1, never written again
published/news/versions/1/widgets/card.k3x9a.json
published/news/versions/2/index.json      release 2
published/news/versions/2/widgets/card.p0q2m.json
published/news/index.json                 Live: release 1's index, pointing into versions/1/
published/news/index.preview.json         Preview: release 2's
libraries/news/modules/releases/releases/1.json      each release's record
libraries/news/modules/releases/deployments.json     every time a channel was pointed`

const channelFiles = lines('packages/sdk/src/api/api.js', 5, 6)
const moduleEntry = lines('packages/modules/releases/src/server.js')
const publicationFile = lines('packages/modules/releases/src/server/publication.js', 1, 2)
const publishProblem = lines('packages/modules/releases/src/server/publication.js', 14, 27)
const nextNumber = lines('packages/modules/releases/src/server/releases.js', 21, 25)
const publish = lines('packages/modules/releases/src/server/releases.js', 27, 42)
const publishRoute = lines('packages/modules/releases/src/server/routes.js', 25, 33)
const queued = lines('packages/server/src/store/moduleStore.js', 9, 12)
const changes = lines('packages/modules/releases/src/server/described.js', 12, 20)
const deploy = lines('packages/modules/releases/src/server/deploying.js', 22, 32)
const channelRoute = lines('packages/modules/releases/src/server/routes.js', 35, 43)
const pointedIndex = `{
  "format": "blocks-index",
  "release": 1,
  "deployedAt": "2026-12-17T09:30:00.000Z",
  "widgets": [{ "id": "card", "file": "versions/1/widgets/card.k3x9a.json" }]
}`
const cacheFor = lines('packages/server/src/routes/published.js', 6, 14)

const tour = [
  {
    ticket: '#109',
    title: 'Checked against the app it’s for',
    text: 'With the builds module there, a release is checked first against the build the library’s app has installed, with what its extensions add: the first thing that build couldn’t draw is refused in a sentence (<code>The app in build 5.20.0 (a1b2c3d) can’t draw Pull quote: …</code>). A page opened before another build was installed is told to reload. A dev-linked extension stops it. The release records the build, its layouts (in a <code>layouts.&lt;hash&gt;.json</code> of their own, named by the index) and a hash each of its theme, icons, layouts and extensions, so the list says which of those changed too.',
  },
  {
    ticket: '#110',
    title: 'Channels, grown up',
    text: 'A small library’s channel index carries each widget’s <code>definition</code> in it (up to 200,000 characters), so an app draws its first screen after one request. Live is checked again with every app the library names as it goes, refused by one that can’t draw it or let through with a <code>note</code>. A release can be restored to the drafts with its look, layouts and icons, and one widget rolled back on its own from its versions.',
  },
  {
    ticket: '#74, #73',
    title: 'R2’s lock, and the edge cache',
    text: 'On Cloudflare, many Workers share one bucket, so the store’s queue isn’t enough: <code>r2Storage</code> takes a lease on one object by a write only on the version it read, taken over once it’s a minute old, and <code>oneAtATime</code> holds it. In front of the bucket, <code>@munsonlabs/lastgood</code>’s <code>throughCache</code> serves what never changes from the edge and asks for an index fresh, keeping its last good answer for when the bucket fails, never a 404.',
    code: `throughCache(request, () => origin(request, env), caches.default, { waitUntil: (keeping) => ctx.waitUntil(keeping) })`,
  },
  {
    ticket: '#111',
    title: 'What an app’s page reads',
    text: '<code>@curlytail/releases/channels</code>: <code>createChannelLoader</code>, a channel through core’s library loader; <code>useInstalledLibrary</code>, the library from the studio the install’s <code>app.json</code> names, saying <code>curlytail:drift</code> when what’s live was made for another build; <code>useWebview</code> with <code>&lt;WebviewPart&gt;</code> and <code>&lt;WebviewLayout&gt;</code> for a webview’s page; and picking, for a page the studio frames.',
    code: `const library = useInstalledLibrary(storiesKit, { install: INSTALL, fallback: 'stories' })`,
  },
  {
    ticket: '#112',
    title: 'Releases in the studio',
    text: 'Publish in the editor and the layout editor says what changed since what’s live and puts the release on Preview, with <em>Make it live</em> from there. The overview shows what’s live; the Releases page lists releases, deploys and the drafts’ history; a widget’s History is each version against its draft, and Discard changes puts it back to how it’s live.',
  },
  {
    ticket: '#116, #117',
    title: 'Each library’s app, by its address',
    text: 'The builds module’s server part keeps each library’s apps (Production, Staging, a developer’s), reading what’s installed at each fresh when asked; <code>builds</code>, the service, is what a release is checked with. Its studio part loads a library’s app from the address it’s edited with, once an address, on Settings → Apps.',
  },
  {
    ticket: '#115, #118',
    title: 'The install, built and named',
    text: '<code>vite build</code> writes the install in a folder of its version, <code>app.json</code> beside it saying which, <code>studio/kit.json</code> what its kit can draw, and with <code>element</code>, an <code>element.js</code> any page can load. Before a deploy, <code>checkInstall</code> asks the studio whether every library running the build still draws what’s live, and <code>nameStudio</code> writes each environment’s studio into <code>app.json</code>.',
  },
  {
    ticket: '#119, #120',
    title: 'Extensions',
    text: 'A library’s kit extensions kept on the server as copies of their builds, checked, named for what’s in them and published beside the library for good; a zip fetched from an address only from a public host (<code>@munsonlabs/sitereader/hosts</code>). The Extensions page unzips one in the page or links a dev build, which stops a release until its zip replaces it.',
  },
  {
    ticket: '#121',
    title: 'Webviews',
    text: 'A whole page an app declares (a story page) edited as a library of its own, one copy for each library, released with its library and checked against its build’s <code>webviews/&lt;id&gt;/kit.json</code>, each on a channel in an index of its own, <code>index.&lt;webview&gt;.json</code>.',
  },
  {
    ticket: '#139–#141',
    title: 'The stories example, complete',
    text: 'The kit with its own blocks, icons, layouts and samples; the feed and the story page reading what’s live through their install; and two chart extensions, a Sparkline web component in one plain file and a Chart written in Vue as a custom element that asks the page for its Vue.',
  },
]

const files = [
  { path: 'packages/modules/releases/package.json', change: 'new' },
  { path: 'packages/modules/releases/src/server.ts', change: 'new' },
  { path: 'packages/modules/releases/src/server/publication.ts', change: 'new' },
  { path: 'packages/modules/releases/src/server/releases.ts', change: 'new' },
  { path: 'packages/modules/releases/src/server/described.ts', change: 'new' },
  { path: 'packages/modules/releases/src/server/deploying.ts', change: 'new' },
  { path: 'packages/modules/releases/src/server/routes.ts', change: 'new' },
  { path: 'packages/sdk/src/api/api.ts', change: 'edit', note: 'CHANNEL_FILES' },
  { path: 'packages/sdk/src/api/index.ts', change: 'edit', note: 'CHANNEL_FILES' },
  { path: 'packages/server/src/store/index.ts', change: 'edit', note: 'oneAtATime' },
  { path: 'packages/server/src/store/moduleStore.ts', change: 'edit', note: 'oneAtATime' },
  { path: 'packages/server/src/routes/published.ts', change: 'edit', note: 'a release’s files for good' },
]

const tasks = [
  {
    id: 'releases-module',
    text: 'Make <code>@curlytail/releases</code>, a module whose <code>./server</code> is named <code>releases</code>, and give a module’s store the store’s <code>oneAtATime</code>.',
  },
  {
    id: 'releases-publish',
    text: 'Write <code>POST /api/releases/&lt;library&gt;</code>: refuse what isn’t a publication or has a file outside it, then write it as the next release in <code>versions/&lt;n&gt;/</code>, the index last, and record it.',
    hint: 'The next number is past every record and every folder already under <code>versions/</code>. Why both?',
  },
  {
    id: 'releases-list',
    text: 'Write <code>GET /api/releases/&lt;library&gt;</code>: the releases newest first, each widget with its version and what changed since the one before, and where each channel points, and every deploy.',
    hint: 'A widget’s version is the order its hashes were first seen in. Walk the releases oldest first.',
  },
  {
    id: 'releases-channels',
    text: 'Write <code>POST /api/releases/&lt;library&gt;/channels/&lt;channel&gt;</code>: the release’s index as <code>index.json</code> (Live) or <code>index.preview.json</code> (Preview), its paths from the library’s folder, and the deploy recorded.',
    hint: 'The loader reads a widget’s file relative to the index it read. From <code>/published/news/index.json</code>, what path reaches <code>versions/1/widgets/…</code>?',
  },
  {
    id: 'releases-cache',
    text: 'Serve a release’s files cached for good, and a channel’s index fresh, <code>index.preview.json</code> too. Run <code>npm run check 19</code>.',
  },
]

const compareServer = [
  {
    path: 'server/publishing.js',
    adds: [
      'The release’s layouts, written beside its widgets as <code>layouts.&lt;hash&gt;.json</code> and named by its index, its webviews’ publications under <code>webviews/&lt;name&gt;/</code>, and the build it went out with. Its record is <code>release.json</code> in the release’s own folder, under <code>published/</code>, where your repo keeps it in the module’s folder of the library: what apps load is all that’s published.',
      'Its next number is one past the newest record. Your repo’s goes past every folder under <code>versions/</code> too, so a library made again under an id never writes over a release out there.',
    ],
  },
  {
    path: 'server/deploying.js',
    adds: [
      'The same pointing, with each widget’s definition in the channel’s index while the library is small (<code>MAX_INLINE</code>), and each webview’s channel pointed with it, one the release hasn’t got taken off.',
    ],
  },
  {
    path: 'server/routes.js',
    adds: [
      'The build checks (<code>buildCheck.js</code>) as it publishes and as it goes live, a release restored to the drafts, and a widget’s versions and rollback (<code>widgetVersions.js</code>).',
    ],
  },
]

const questions = [
  {
    q: 'Why may a release never change once written?',
    a: 'Because what’s out there points at it: a channel, a reader’s cache, the edge’s copy, a log of what went live when. If release 3 could change, rolling back to it might not bring back what readers saw, and a file cached for good would be wrong for good. Written once, a number means one thing forever, so its files can be cached for a year and going back is exact.',
  },
  {
    q: 'Why is the index written last?',
    a: 'An app (or a channel) finds a release by its index. Written first, there’d be a moment when it names widget files not there yet. Last, a folder with an index is a whole release, even if the server stopped halfway through writing.',
  },
  {
    q: 'Why may a channel’s index change but nothing it points at?',
    a: 'The channel is the one thing that has to change for readers to see something new, and it’s one small file, read fresh. Everything else is under a release’s folder or named by its hash, so it can be cached for good: a reader asks the studio for one small file, and has the rest already.',
  },
  {
    q: 'Why is rolling back only pointing back?',
    a: 'The earlier release is still there, every file of it, exactly as it went out. Pointing Live at it is one write, and nothing is rebuilt or copied that could go wrong; it’s recorded in the deploys like any other, so the history says it happened.',
  },
  {
    q: 'Why check against the installed build and not the studio’s kit?',
    a: 'Readers draw with the app that’s installed, which may be older or newer than the kit the studio has open. A widget using a block the installed build hasn’t got would go out and be skipped on every reader’s screen. Checked against that build’s own <code>kit.json</code>, the release is refused before it’s written, in a sentence naming what it can’t draw.',
  },
  {
    q: 'Why inline widgets in the index up to a size, and not always?',
    a: 'Inline, a small library draws its first screen after one request instead of one per widget. But the index is read fresh every time and its widgets are in every reader’s first download: past a size, it costs more than the requests it saves, and widget files cached for good serve better.',
  },
  {
    q: 'Why check a release again as it goes live, when it was checked as it was published?',
    a: 'The app installed may have changed since: a new build deployed, an older one rolled back to. What drew release 3 then may not draw it now, so it’s checked with every app that shows readers what’s live, as it goes.',
  },
  {
    q: 'Why always publish to Preview first?',
    a: 'So the release is seen as readers would see it, with the real app and the real data, before any reader does. Making it live is a separate, deliberate step, and pointing Live at what’s on Preview is the same pointing as any other.',
  },
  {
    q: 'Why may a widget be rolled back on its own, not only the whole library?',
    a: 'Most mistakes are one widget’s. Rolling back the library would undo every other widget’s fixes with it; putting one widget’s earlier version back among the drafts fixes that one, and the next release carries it with everything else.',
  },
  {
    q: 'Why does a conditional write on the read version make the R2 lock safe?',
    a: 'Two Workers may both read that the lock is free. Each then writes only if the object is still the version it read: the first succeeds, which changes the version, so the second’s write fails and it knows it lost. No two can both think they hold it.',
  },
  {
    q: 'Why may a lease be taken over after a minute?',
    a: 'A Worker holding it may be killed before it lets go, and then nobody could ever change anything. A minute is far longer than any change takes, so a lease that old belongs to a Worker that’s gone.',
  },
  {
    q: 'Why read an index fresh but serve a widget file from the edge?',
    a: 'The index is the channel: it changes when a release goes live, and must be read fresh to see it. A widget file is under a release or named by its hash, so it never changes: serving it from the edge is always right, and fast.',
  },
  {
    q: 'Why never keep a 404 as a good answer?',
    a: 'A 404 may be a moment’s state: a channel not pointed yet, a file asked for before it’s written. Kept, it would be served in place of the real answer once it existed, and served again whenever the bucket failed, hiding what readers had.',
  },
  {
    q: 'Why does an app read its studio from <code>app.json</code> instead of its own config?',
    a: 'The install is built once and deployed to many places, each with its own studio (staging’s, production’s). <code>app.json</code> is written per environment (<code>nameStudio</code>), so the same build reads from the studio its install was named for, not one baked into the code.',
  },
  {
    q: 'Why say drift as an event and not refuse to draw?',
    a: 'A release made for another build usually still draws, and a blank app helps no reader. The page draws, and says so, so the people watching (a banner, a log) can fix it by installing the right build or publishing again.',
  },
  {
    q: 'Why read an install each time instead of keeping a copy?',
    a: 'What’s installed changes whenever the app deploys, without the studio being told. A copy would be stale, and a release checked against it could pass for a build no reader has any more.',
  },
  {
    q: 'Why does a webview’s library take its library’s app?',
    a: 'A webview’s page is installed with the app, built from the same build. Its library is released with its library, so they must be checked against one install, the one readers have.',
  },
  {
    q: 'Why may one studio hold libraries for any number of apps?',
    a: 'Each library names the app it’s for and loads its kit from where it’s installed, so the studio never builds any app in. One studio, many apps, each deploying on its own.',
  },
  {
    q: 'Why load an app once per address, not once per library?',
    a: 'Two libraries on one app share its kit. Loading it once means one copy of its code in the page, one set of its blocks, and no two copies of Vue components fighting over the same names.',
  },
  {
    q: 'Why put each build’s files in a folder of its version?',
    a: 'So two builds never share a file name. A page that loaded build A keeps loading A’s files while B is deployed, and those files can be cached for good, since a version’s folder never changes.',
  },
  {
    q: 'Why may <code>app.json</code> be cached briefly but the version’s folder for good?',
    a: '<code>app.json</code> says which version is installed, which changes with every deploy, so it can only be cached briefly. The version’s folder is that version’s files and nothing else, so it never changes.',
  },
  {
    q: 'Why build once and name the studio per environment?',
    a: 'What’s tested on staging is then exactly what goes to production, byte for byte; only which studio it reads from differs, written into <code>app.json</code> as it’s deployed.',
  },
  {
    q: 'Why refuse a studio on this machine in <code>nameStudio</code>?',
    a: 'A deployed app pointing at <code>localhost</code> reads from every reader’s own machine, where there’s no studio: it would draw nothing for anyone. It’s a mistake that’s easy to make and invisible until it’s live, so it’s refused before it goes.',
  },
  {
    q: 'Why refuse private hosts when the studio fetches a zip for a page?',
    a: 'The studio’s server would fetch whatever address it’s given, from inside its own network: a private host would let a page reach what only the server can (internal services, a cloud’s metadata). Only a public host is fetched, and each redirect is checked the same.',
  },
  {
    q: 'Why publish an extension’s copy with the library rather than load it from where it was made?',
    a: 'Where it was made may change or go away. A copy, named for what’s in it and kept beside the release, is the very code the release went out with, loaded from the same place as the rest, for as long as the release is.',
  },
  {
    q: 'Why does a dev link stop a release?',
    a: 'A dev link is a build on a developer’s machine. Readers can’t load it, so a release using it would draw nothing of its blocks for anyone; its zip must take its place first.',
  },
  {
    q: 'Why unzip in the page rather than on the server?',
    a: 'The page can show what’s in it (its blocks drawn, its sizes) before anything is kept, and the server only ever receives files it then checks itself, never a zip to unpack, with what that costs and risks.',
  },
  {
    q: 'Why install a webview’s page with the app instead of serving it from the studio?',
    a: 'The page is part of the app: it runs the app’s code, with the app’s kit, and is deployed when the app is. Served from the studio, it would draw with code no app has, and change when no app did.',
  },
  {
    q: 'Why does each library have its own copy of each webview?',
    a: 'Each library is edited and released on its own. Shared, a change to one library’s story page would go out with another library’s release, unchecked and unseen.',
  },
  {
    q: 'Why does the kit commit what its build can draw (<code>supports/*.json</code>)?',
    a: 'So what a build can draw is known from the code, reviewed in a pull request like any other change, and a check can read it without building or running the app.',
  },
  {
    q: 'Why give the story page a kit of its own?',
    a: 'It draws a story, not a feed: other sources (the story itself, related stories) and other blocks. Its own kit says exactly what it can draw, so its webview is checked against that, not the feed’s.',
  },
  {
    q: 'Why does the studio never build the app in?',
    a: 'Then a studio would be tied to one app, and redeployed whenever the app changed. Loading each library’s app from where it’s installed, the studio edits with exactly what readers have.',
  },
  {
    q: 'Why always pass <code>--strictPort</code>?',
    a: 'Addresses are written down: in <code>app.json</code>, in a library’s apps, in the studio. A dev server that quietly took the next port would be somewhere nothing points, and fail in ways that look like anything else.',
  },
  {
    q: 'Why show both a plain and a Vue custom element?',
    a: 'An extension can be written with any tools or none. One in a single plain file shows how little it takes; one in Vue shows how to use a framework without shipping a second copy of it.',
  },
  {
    q: 'Why must the Vue extension use the page’s Vue?',
    a: 'Two copies of Vue on one page don’t share reactivity or components: a ref from one isn’t reactive in the other, and the bundle doubles. Asking the page for its Vue, the extension is drawn by the same one as everything else.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      The studio’s Publish (chapters 10 and 13) writes the library’s files where its app reads them, the index over the
      one before. Every reader gets every change the moment it’s written, nobody can try it first, and going back is
      publishing the old widgets again, if anyone still has them. A widget file cached for good is fine; an index
      written over isn’t.
    </p>
  </Callout>

  <p>
    This chapter is milestone 7: releases, builds and extensions. Each publish is a <strong>release</strong> that never
    changes, written once under a number of its own. Apps read a <strong>channel</strong>, Live or Preview, a small
    index pointing at one release; going live is pointing it, and <strong>rolling back</strong> is pointing it back.
    Around them your repo checks a release against the app it’s for, keeps each library’s apps by their addresses,
    builds the install, caches at the edge, and adds extensions and webviews. You’ll build the three in bold, as a
    module of the studio’s server.
  </p>

  <C19Channels />

  <h2>Build it</h2>

  <Step :n="1" title="Where it all goes">
    <p>
      Releases are a module, as notes were in chapter 16: a studio without it drafts as ever. What it needs of the server
      is small.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
    <p>Before, a library’s published folder was one index, written over. After, it’s releases, and two pointers:</p>
    <CodeBlock :code="before" lang="sh" file="before" :numbers="false" />
    <CodeBlock :code="after" lang="sh" file="after" :numbers="false" />
    <p>Which file is which channel is the server’s and the apps’ both, so it’s in the SDK:</p>
    <CodeBlock :code="channelFiles" file="packages/sdk/src/api/api.ts" :numbers="false" />
  </Step>

  <Step :n="2" title="A module of the server">
    <p>
      Its server part is a name and its routes, mounted at <code>/api/releases/</code>, each handed the store kept to its
      own folders (chapter 16):
    </p>
    <CodeBlock :code="moduleEntry" file="packages/modules/releases/src/server.ts" />
    <p>
      Publishing and pointing both read, then write. Two at once must take turns with each other and with the server’s
      own changes, so a module’s store carries the store’s queue:
    </p>
    <CodeBlock :code="queued" file="packages/server/src/store/moduleStore.ts" :numbers="false" :added="[3]" />
  </Step>

  <Step :n="3" title="Publishing a release">
    <p>
      The studio sends what <code>createPublication</code> makes (chapter 10), its index and a file per widget, and a
      note. Those files are written under the library’s published folder, so none may climb out of it:
    </p>
    <CodeBlock :code="publicationFile" file="packages/modules/releases/src/server/publication.ts" :numbers="false" />
    <CodeBlock :code="publishProblem" file="packages/modules/releases/src/server/publication.ts" :numbers="false" />
    <p>
      Each release takes the next number, past every one recorded and every folder already published, so nothing out
      there is ever written over:
    </p>
    <CodeBlock :code="nextNumber" file="packages/modules/releases/src/server/releases.ts" :numbers="false" />
    <p>
      Then its files, the index last, as chapter 10’s Publish did, but into a folder of its own. Its record goes in the
      module’s folder of the library: each widget by its file’s hash, so a list can say what changed.
    </p>
    <CodeBlock :code="publish" file="packages/modules/releases/src/server/releases.ts" :numbers="false" />
    <CodeBlock :code="publishRoute" file="packages/modules/releases/src/server/routes.ts" :numbers="false" />
    <Callout kind="why" title="Why a release never changes">
      <p>
        A channel, a reader’s cache, the edge and the deploys all point at it by number. If release 3 could change,
        going back to it might not bring back what readers saw. Written once, its files can be cached for a year, and
        rolling back is exact.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="What changed">
    <p>
      <code>GET /api/releases/&lt;library&gt;</code> lists them newest first. A widget’s version is the order its contents
      were first seen in, so a card changed and changed back is version 1 again; and past the first, each says what
      changed since the one before:
    </p>
    <CodeBlock :code="changes" file="packages/modules/releases/src/server/described.ts" :numbers="false" />
  </Step>

  <Step :n="5" title="Channels, and rolling back">
    <p>
      Nothing loads a release until a channel points at it. Pointing is writing the release’s index as the channel’s,
      each widget’s path from the library’s folder, since that’s where the channel’s index is read from:
    </p>
    <CodeBlock :code="deploy" file="packages/modules/releases/src/server/deploying.ts" :numbers="false" />
    <CodeBlock :code="pointedIndex" lang="json" file="published/news/index.json" :numbers="false" />
    <p>
      A library loader reads it as any index (chapter 10): a widget’s file relative to the index, so
      <code>/published/news/versions/1/widgets/card.k3x9a.json</code>. An app changes nothing to read releases.
    </p>
    <CodeBlock :code="channelRoute" file="packages/modules/releases/src/server/routes.ts" :numbers="false" />
    <Callout kind="tip">
      <p>
        Try it in the live part above: publish twice, make 2 live, then make 1 live. Release 2’s files are still there,
        and nothing under <code>versions/</code> was written again.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="Cached for good, or asked for fresh">
    <p>
      Chapter 13 cached a file named by its hash for good and anything else never. A release’s files never change either,
      its index included. And <code>index.preview.json</code> looked like a hashed name, <code>preview</code> its hash: a
      channel cached for a year would never show the next release. So:
    </p>
    <CodeBlock :code="cacheFor" file="packages/server/src/routes/published.ts" :numbers="false" :added="[2, 3, 4, 6, 7, 9]" />
  </Step>

  <Step :n="7" title="What else your repo has">
    <div class="c19-tour">
      <article v-for="item in tour" :key="item.ticket" class="c19-tour-item">
        <h4 class="c19-tour-title"><span class="c19-tour-ticket">{{ item.ticket }}</span> {{ item.title }}</h4>
        <p class="c19-tour-text" v-html="item.text" />
        <CodeBlock v-if="item.code" :code="item.code" lang="js" :file="item.ticket" :numbers="false" />
      </article>
    </div>
    <Callout kind="why" title="Where your repo goes past the prototype">
      <ul>
        <li>A release’s number is past every folder under <code>versions/</code> as well as every record, so a library made again under an id never writes over one out there.</li>
        <li>A channel’s index, Preview’s included, is never cached as if it were a hashed file.</li>
        <li>Changes take turns across Workers sharing one bucket (R2’s lock), not only within one.</li>
      </ul>
    </Callout>
    <p>
      That’s milestone 7. What’s published goes out as releases, tried on Preview and made live, each app read where it’s
      installed and each release checked against it. Everything so far is made by hand; the AI, in
      <a href="#/chapter/ai">chapter 20</a>, asks for it in words.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="19" />
  <SolutionPeek
    :milestone="19"
    :files="[
      'packages/modules/releases/src/server/publication.ts',
      'packages/modules/releases/src/server/releases.ts',
      'packages/modules/releases/src/server/described.ts',
      'packages/modules/releases/src/server/deploying.ts',
      'packages/modules/releases/src/server/routes.ts',
      'packages/server/src/routes/published.ts',
    ]"
  />
  <CompareReal :files="compareServer" root="packages/modules/releases/src" />
  <CheckYourself :questions="questions" />
</template>

<style scoped>
.c19-tour {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.c19-tour-item {
  min-width: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c19-tour-title {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
}
.c19-tour-ticket {
  margin-right: 0.35rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 700;
}
.c19-tour-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}
.c19-tour-item :deep(pre) {
  margin-bottom: 0;
}
</style>
