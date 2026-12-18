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
import C21Lock from './parts/C21Lock.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 21's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(21, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/packages/
  server/src/auth/basicAuth.ts        basicAuth, the password lock
  server/src/answers.ts               refusedPage, a refusal a person reads
  server/src/handler.ts               the page behind the same lock as the API
  server/src/node/requests.ts         Node's request as fetch's, and back
  server/src/node/serveStudio.ts      serveStudio, the built studio and its server on one port
  third-party/sitefolder/             @munsonlabs/sitefolder, knowing nothing of Curlytail
    src/siteFolder.ts                 a built site's folder answered as fetch answers
    src/types.ts                      a file's type by its ending`

const passwordIn = lines('packages/server/src/auth/basicAuth.js', 5, 14)
const basicAuth = lines('packages/server/src/auth/basicAuth.js', 20, 26)
const sent = `GET / HTTP/1.1
Authorization: Basic ZWRpdG9yOmN1cmx5LXRhaWxz      base64 of "editor:curly-tails"`
const refusedPage = lines('packages/server/src/answers.js', 12, 17)
const lockedPage = lines('packages/server/src/handler.js', 63, 65)
const namesIn = lines('packages/third-party/sitefolder/src/siteFolder.js', 9, 19)
const opensAPage = lines('packages/third-party/sitefolder/src/siteFolder.js', 28, 29)
const siteFolder = lines('packages/third-party/sitefolder/src/siteFolder.js', 36, 53)
const lockOf = lines('packages/server/src/node/serveStudio.js', 9, 13)
const serveStudio = lines('packages/server/src/node/serveStudio.js', 20, 35)
const running = `// server.js, beside the studio's build, on any host that runs Node
import { fileStorage, serveStudio } from '@curlytail/server/node'
import { serverModules } from './modules.js'

const studio = await serveStudio({
  storage: fileStorage('/data/studio'),
  pages: 'apps/studio/dist',
  password: (env) => env.STUDIO_PASSWORD,
  modules: serverModules,
})
console.log(\`The studio is at \${studio.url}\`)`

const tour = [
  {
    ticket: '#68',
    title: 'The curlytail command',
    text: 'Run in an app’s folder, it loads the kit through the app’s own Vite config, as the app does, so its <code>.vue</code> blocks and aliases resolve: <code>--kit</code>, else the studio entry the app’s <code>curlytail()</code> plugin names (its <code>api.studioEntry</code>). <code>describe</code> prints <code>describeKit</code>, <code>samples</code> the kit’s samples, <code>validate</code> every problem with each widget file through <code>admit</code> (exit 1 on an error, never a warning), and <code>migrate</code> writes each widget back at the version a studio writes. An icon the kit’s set hasn’t got is advised by the nearest names (<code>nearestIcons</code>: the same words in another order, then the fewest letters apart), in <code>validate</code> and in the AI’s advice.',
    lang: 'sh',
    code: `$ npx curlytail validate src/widgets/story-card.json
src/widgets/story-card.json
  error #kicker: Unknown block "Kickr"
  advice "story-card": "more" names the icon "arrow-rigth" (name), which lucide hasn't got, so it draws nothing: "arrow-right"`,
  },
  {
    ticket: '#69',
    title: 'curlytail import',
    text: 'Every library of one studio copied to another, through each one’s API: drafts, layouts, look, icons, samples, named webviews, images and fonts. One the new studio already has is left as it is, and releases aren’t copied, each said in the output. Each studio’s login is its own, read from the shell: <code>CURLYTAIL_FROM_PASSWORD</code> (or <code>_TOKEN</code>, or Access’s two) and <code>CURLYTAIL_TO_PASSWORD</code>.',
    lang: 'sh',
    code: 'npx curlytail import https://old.studio.example.com https://studio.example.com',
  },
  {
    ticket: '#79',
    title: 'Changesets, and publishing off until a person turns it on',
    text: 'A change to what a package ships comes with a changeset. Pending ones open a Version Packages pull request; merging it publishes every public package whose version moved, from the <code>dist</code> CI built and tested, with provenance, one run at a time. Until a person sets the repository’s <code>PUBLISH_PACKAGES</code> and <code>NPM_TOKEN</code>, nothing is published, and main’s packages are previewed on pkg.pr.new instead.',
    lang: 'yaml',
    code: `release:
  needs: verify
  if: vars.PUBLISH_PACKAGES == 'true'`,
  },
  {
    ticket: '#138',
    title: 'Brand marks, and the paw',
    text: 'Every package, module and app has a mark: Curlytail’s logo with the package’s glyph cut through a seal in its corner, all drawn from one construction by <code>npm run marks</code> and held to it by the build tools’ tests. Curlytail’s own paw, drawn as its mark is, walks behind the ask boxes out of the box; a paw from Settings, the studio or its app is drawn in its place.',
  },
  {
    ticket: '#142',
    title: 'The Harbour Herald',
    text: 'A second example, laid out as a repo that was there before Curlytail: a made-up paper whose app already had a bridge to its native side. Its kit (<code>packages/kit</code>) takes that bridge as its widgets’ context; a Vue plugin (<code>packages/curlytail</code>) gives the front page its Curlytail style, <code>StoryContainer</code> and <code>WidgetContainer</code>; the stand-in front page installs the app beside it in its <code>vite.config.ts</code>; and a story page is its webview. The app changes in one line: <code>npm run dev:harbour</code> runs it.',
    code: `app.use(heraldCurlytail, { bridge })`,
  },
  {
    ticket: '#143',
    title: 'Its pipeline: check before you switch',
    text: 'Built once, packed, then each environment’s studio is asked whether every library running the app still draws what’s live and in preview with this build, and the deploy stops naming what it can’t. Each environment’s folder is the same <code>dist/</code>, differing only in the install’s <code>app.json</code>. Before switching an environment to a version (or back, a rollback), <code>activate.ts</code> checks again: it warns by default, and with <code>CURLYTAIL_CHECK=block</code> refuses unless forced with a reason.',
    code: `if (!wrong.length) return { switching: true, said }
const reason = forcedBecause?.trim()
if (block && !reason) return { switching: false, said: [...said, 'Not switching:', ...wrong.map((line) => \`  \${line}\`)] }
return { switching: true, said: [...said, \`Switching anyway\${reason ? \` (forced: \${reason})\` : ''}:\`, ...wrong.map((line) => \`  \${line}\`)] }`,
  },
  {
    ticket: '#154',
    title: 'An app’s config from its own folder',
    text: 'Every app’s <code>vite.config.ts</code> is shipkit’s <code>vueConfig(import.meta.url)</code>: its folder, base, page and <code>dist/</code> worked out from the config file, not the shell, so it builds the same from the repo’s root, its own folder or CI. The stopgap, <code>packages/vite.app.ts</code>’s <code>appFolder</code>, is gone.',
    code: `const base = vueConfig(import.meta.url)\nexport default { ...base, plugins: [...base.plugins!, curlytail({ id: 'stories', … })] }`,
  },
  {
    ticket: '#146',
    title: 'Ready to ship',
    text: 'Every README saying what’s true, each package’s table of entries matching its <code>exports</code>, and <code>docs/improvements.md</code>: what’s done beyond the prototype, what’s now, the known gaps, what was dropped and what’s later, each in a sentence. <code>npx vp run verify</code> green from a clean clone.',
  },
]

const files = [
  { path: 'packages/server/src/auth/basicAuth.ts', change: 'new' },
  { path: 'packages/server/src/answers.ts', change: 'edit', note: 'refusedPage' },
  { path: 'packages/server/src/handler.ts', change: 'edit', note: 'the page locked' },
  { path: 'packages/server/src/index.ts', change: 'edit', note: 'basicAuth' },
  { path: 'packages/server/src/node/requests.ts', change: 'new' },
  { path: 'packages/server/src/node/middleware.ts', change: 'edit', note: 'from requests.ts' },
  { path: 'packages/server/src/node/serveStudio.ts', change: 'new' },
  { path: 'packages/server/src/node/index.ts', change: 'edit', note: 'serveStudio' },
  { path: 'packages/server/package.json', change: 'edit', note: '@munsonlabs/sitefolder' },
  { path: 'packages/third-party/sitefolder/package.json', change: 'new' },
  { path: 'packages/third-party/sitefolder/src/index.ts', change: 'new' },
  { path: 'packages/third-party/sitefolder/src/siteFolder.ts', change: 'new' },
  { path: 'packages/third-party/sitefolder/src/types.ts', change: 'new' },
]

const tasks = [
  {
    id: 'ship-basic-auth',
    text: 'Write <code>basicAuth(password)</code> in <code>packages/server/src/auth/basicAuth.ts</code>, exported from <code>@curlytail/server</code>: a lock like <code>bearerToken</code>, the password read from an <code>Authorization: Basic</code> header, asking for <code>Basic</code> when it refuses.',
    hint: 'What should a header that isn’t base64 at all do: throw, or let nobody in? And a password that isn’t set?',
  },
  {
    id: 'ship-locked-page',
    text: 'Put the page behind the same lock: the handler, called itself, answers the host’s <code>page</code> only for a request its <code>auth</code> lets in, and any other with <code>refusedPage</code>, a sentence, 401 asking for what the lock wants or 403.',
  },
  {
    id: 'ship-site-folder',
    text: 'Make <code>@munsonlabs/sitefolder</code>: <code>siteFolder(folder, { immutable })</code>, a built site’s files answered as <code>fetch</code> answers, with their types, an <code>ETag</code> and caching, a page address it hasn’t its <code>index.html</code>, and nothing hidden or outside the folder.',
    hint: 'A browser opening <code>/libraries/news</code> and a script asking for <code>/assets/gone.js</code> are both missing a file. Which one should get the page?',
  },
  {
    id: 'ship-serve-studio',
    text: 'Write <code>serveStudio</code> in <code>@curlytail/server/node</code>: the handler, its page the studio’s <code>dist/</code> through <code>siteFolder</code>, on one port, refusing to start without a lock or a build. Move <code>toRequest</code> and <code>sendResponse</code> out of <code>middleware.ts</code> to share them. Run <code>npm run check 21</code>.',
  },
]

const compareServer = [
  {
    path: 'auth.js',
    adds: [
      'The same reading of the header (<code>basicPassword</code>), and a lock that says nothing of what it wants: the 401 that asks is made apart from it, in <code>locks.js</code>. Your lock carries <code>asksFor</code>, as <code>bearerToken</code> does, so the handler asks for whatever lock it was given.',
      'Its <code>sameToken</code> compares the bytes themselves; yours compares SHA-256 digests, so how long a wrong password takes to refuse says nothing of its length either.',
    ],
  },
  {
    path: 'locks.js',
    adds: [
      '<code>passwordGate</code> and <code>accessGate</code>, gates a host puts in front of the handler, each deciding what’s published by its path. Yours is the handler’s own: every host, Node, a Worker or your own, locks the page the same, and none can forget to.',
    ],
  },
  {
    path: 'node.js',
    adds: [
      '<code>serveStudio</code> on Hono and <code>@hono/node-server</code>’s <code>serveStatic</code>, with an <code>access</code> option checking Cloudflare Access’s token. Given neither lock, it serves the studio unlocked; yours refuses to start.',
      'Every address it hasn’t a file for is the studio’s <code>index.html</code>, a missing script too; yours answers a page with it and a missing file 404.',
    ],
  },
]

const questions = [
  {
    q: 'What does a shared password give up compared to Access?',
    a: 'Knowing who someone is. Everyone with the password is the same person: there’s no saying who changed what, no turning one person away without changing it for everyone, no second factor, and every request reaches the server before it’s refused, where Access stops it at the edge.',
  },
  {
    q: 'Why use the browser’s own login box instead of a login page?',
    a: 'There’s nothing to build or serve before signing in, so nothing has to be left unlocked for it: the page itself is behind the lock. The browser then sends the password with every request, the page’s, its scripts’ and the API’s, and a script can send it the same way.',
  },
  {
    q: 'Why is the page behind the same lock as the API, and in the handler?',
    a: 'A locked API with an open page still hands a stranger the studio’s code and its modules, and a page that can’t do anything. In the handler, every host locks the page the same way; left to each host, one would forget.',
  },
  {
    q: 'Why is a refused page a sentence, not JSON?',
    a: 'A person reads it, once they’ve cancelled the browser’s login box. JSON is for the studio’s code; a sentence is for whoever is looking at the screen.',
  },
  {
    q: 'Why is serveStudio a few lines over the same handler a Worker uses, and what does that rule out?',
    a: 'So the studio answers the same wherever it runs, and is tested once. It rules out the handler using anything only one host has: no files, no <code>process</code>, nothing of Node or of a Worker. A host only gives it storage, settings and its page.',
  },
  {
    q: 'Why fall back to index.html for any path the server doesn’t answer?',
    a: 'The studio is one page whose router draws <code>/libraries/news</code> in the browser: there’s no such file. Without the fallback, a reload or a shared link would be a 404. Only a request opening a page gets it, so a missing script is still a 404 and never HTML read as code.',
  },
  {
    q: 'Why does serveStudio refuse to start without a lock?',
    a: 'A studio on a public host with no lock lets anyone edit and publish what every reader sees. Forgetting the password should stop the server at once, with a sentence, not serve it open.',
  },
  {
    q: 'Why does sitefolder know nothing of Curlytail?',
    a: 'Serving a built single-page app’s folder is the same for any app. Kept apart, it’s tested alone, and the server only hands it a folder.',
  },
  {
    q: 'Why load the kit through the app’s own Vite config instead of importing it?',
    a: 'A kit is <code>.vue</code> blocks and the app’s aliases and plugins, which Node can’t import on its own. Loaded as the app builds it, the command checks the kit the app really has.',
  },
  {
    q: 'Why does <code>validate</code> exit 1 only on errors, not warnings?',
    a: 'An exit code is what CI acts on. A warning is something a studio would still save; failing a build on it would block widgets a person could publish, and teach everyone to ignore the check.',
  },
  {
    q: 'Why not copy releases?',
    a: 'A release is what one studio published, at its address, checked against the app as it was installed there. Copied, the new studio would claim deploys it never made. Its first release is published from it, and checked there.',
  },
  {
    q: 'Why leave a library the new studio already has untouched?',
    a: 'It may have been worked on there. Left as it is, import can be run twice, or into a studio in use, and lose nothing; to replace one, delete it first.',
  },
  {
    q: 'Why is publishing off by default, and turned on by a person?',
    a: 'A version on npm is public and can’t be taken back or used again. What’s published, under which name, with whose token, is a person’s decision, not something that happens because a workflow file was merged.',
  },
  {
    q: 'Why publish the <code>dist</code> CI built rather than build again in the release job?',
    a: 'Then what’s published is exactly what was tested. A second build could resolve something differently, and the job holding the npm token would have to run build scripts.',
  },
  {
    q: 'Why generate marks rather than draw each by hand?',
    a: 'There are dozens, and more with each package. Drawn by hand they’d drift apart; written by a script, a new package runs it and gets its mark, and the tests hold every file to what the script draws.',
  },
  {
    q: 'Why one construction for every mark?',
    a: 'So they read as one family: the same logo, the same seal in the same corner, and only the glyph different, which is what tells them apart. A change to the construction changes all of them at once.',
  },
  {
    q: 'What does fitting Curlytail into a repo that’s already there teach that the stories example can’t?',
    a: 'The stories example was made for Curlytail, so it hides the seams. An app with its own bridge, styles, pages and build shows what adopting it costs: a kit package, a Vue plugin and the install in its config, and nothing else changed.',
  },
  {
    q: 'Why does the kit take the app’s bridge as its widgets’ context, rather than the app changing to fit Curlytail?',
    a: 'The app was there first and works. Widgets read and act through what it already has, so the bridge stays the one way to the native side, and the app changes in one line.',
  },
  {
    q: 'Why does a rollback in a hurry only warn by default?',
    a: 'A rollback is usually because something is broken now. Blocking it on a check makes the breakage last longer; the check says what it found, and whoever deploys decides. Blocking is there to turn on, with a forced reason said beside what it let through.',
  },
  {
    q: 'Why check against each environment’s studio, not one?',
    a: 'Each has its own libraries and releases: staging’s may be published from newer drafts than production’s. A build that draws one environment’s live release can break another’s.',
  },
  {
    q: 'Why can’t a config read <code>process.cwd()</code> and get the app’s folder?',
    a: 'The working folder is wherever the command was run from: the repo’s root, the app’s folder, a CI step. The same config would build differently from each. The config file’s own address, <code>import.meta.url</code>, is always in the app’s folder.',
  },
  {
    q: 'What would you still not trust a stranger to run, and is that written down?',
    a: 'A studio open to people outside the team: one login can do everything, two Node servers on one bucket can overwrite each other, and nothing logs who did what. It is written down, in <code>docs/improvements.md</code>’s Known gaps and Later.',
  },
  {
    q: 'Why run verify from a clean clone rather than your working copy?',
    a: 'A working copy has what a stranger’s won’t: built <code>dist/</code> folders, caches, untracked files, an old <code>node_modules</code>. Something can pass only because of them. A clean clone is what CI and a newcomer start from.',
  },
]

const built = [
  ['A widget is JSON', 'A tree of nodes drawn by a kit’s own components, reading values, acting, matching, varying and repeating, checked before it’s drawn, themed by tokens (chapters 1 to 9).'],
  ['Publishing and versions', 'Widgets published as files an app loads a widget at a time, read at any version they were written at (10, 11).'],
  ['The studio', 'An editor, a server that keeps libraries with revisions, history and a trash, the studio as an app of modules, the inspector, layouts and the rest of core (12 to 18).'],
  ['Releases', 'Each publish a release that never changes, Live and Preview pointing at one, an app read where it’s installed (19).'],
  ['The AI', 'A model told what the kit has and asked until its answer fits (20).'],
  ['Shipping', 'The studio behind a password on any host, a command for an app’s widgets, a second example, a pipeline and the packages ready for npm (21).'],
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Your studio runs on your machine, and on Cloudflare behind Access. Anywhere else, a VPS, a container, a company’s
      own servers, there’s no Access and no Worker: something has to serve the built studio, its server beside it, and
      keep strangers out of both, while every app still reads what’s published.
    </p>
  </Callout>

  <p>
    This chapter is milestone 9, the last: shipping. You’ll build the studio served whole from one Node process,
    <strong>behind a password</strong> the browser asks for itself, its page as locked as its API and only what’s
    published open. Around it your repo gains a command for an app’s widgets, a second example fitted into an app that
    was there before Curlytail, a pipeline that checks before it switches, and everything ready for npm.
  </p>

  <C21Lock />

  <h2>Build it</h2>

  <Step :n="1" title="Where it all goes">
    <p>
      The lock is the server’s, beside <code>bearerToken</code>. Serving a folder of files knows nothing of Curlytail, so
      it’s a third-party package; serving the studio with it is the server’s <code>./node</code> entry, the one place Node
      is allowed.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="The password from the browser’s box">
    <p>
      Answered 401 with <code>WWW-Authenticate: Basic</code>, a browser shows its own login box, then sends what was typed
      with every request after, as one header:
    </p>
    <CodeBlock :code="sent" lang="sh" file="what the browser sends" :numbers="false" />
    <p>Only the password counts; the name is whatever was typed. A header that isn’t one is no password at all:</p>
    <CodeBlock :code="passwordIn" file="packages/server/src/auth/basicAuth.ts" :numbers="false" />
    <p>
      The lock is the same shape as <code>bearerToken</code> (chapter 15): a setting, compared as digests, none set
      letting nobody in, and <code>asksFor</code>, which is what makes the handler answer 401 asking for it.
    </p>
    <CodeBlock :code="basicAuth" file="packages/server/src/auth/basicAuth.ts" :numbers="false" />
  </Step>

  <Step :n="3" title="The page behind the same lock">
    <p>
      Called itself, the handler answers its own paths and hands every other to the host’s <code>page</code>. That page
      is the studio: it goes behind the same lock, so only what’s published is open.
    </p>
    <CodeBlock :code="lockedPage" file="packages/server/src/handler.ts" :numbers="false" />
    <CodeBlock :code="refusedPage" file="packages/server/src/answers.ts" :numbers="false" />
    <Callout kind="why" title="Why in the handler">
      <p>
        Each host used to lock its own page, or not. In the handler, a Worker, a Node server or one of your own locks it
        the same way, and none can forget to.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="A built site’s folder">
    <p>
      The studio’s build is a folder: <code>index.html</code> and hashed <code>assets/</code>. Answering it is the same
      for any app, so <code>@munsonlabs/sitefolder</code> knows nothing of Curlytail. A path is only ever names inside the
      folder: one that can’t be decoded, holds a NUL, climbs out or names a hidden file is no file at all.
    </p>
    <CodeBlock :code="namesIn" file="packages/third-party/sitefolder/src/siteFolder.ts" :numbers="false" />
    <p>
      The studio’s router draws <code>/libraries/news</code> in the browser; there’s no such file. A browser opening a
      page gets <code>index.html</code>, so a reload works. A missing script doesn’t: HTML read as code is a worse error
      than a 404.
    </p>
    <CodeBlock :code="opensAPage" file="packages/third-party/sitefolder/src/siteFolder.ts" :numbers="false" />
    <CodeBlock :code="siteFolder" file="packages/third-party/sitefolder/src/siteFolder.ts" :numbers="false" />
  </Step>

  <Step :n="5" title="The studio served whole">
    <p>
      <code>serveStudio</code> is a few lines over the handler a Worker runs: Node’s request made a <code>fetch</code>
      one (<code>requests.ts</code>, moved out of <code>middleware.ts</code> to share), the handler asked, its page the
      folder.
    </p>
    <CodeBlock :code="serveStudio" file="packages/server/src/node/serveStudio.ts" :numbers="false" />
    <p>A studio with no lock is a mistake in the code that runs it, said as a sentence before anything listens:</p>
    <CodeBlock :code="lockOf" file="packages/server/src/node/serveStudio.ts" :numbers="false" />
    <p>Run beside the studio’s build, it’s a studio anywhere Node runs:</p>
    <CodeBlock :code="running" file="server.js" :numbers="false" />
    <Callout kind="tip">
      <p>
        Try the lock in the live part above: the studio, its pages and its API ask for the password; what’s published
        never does. Signed in, the browser sends it with everything after.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="What else your repo has">
    <div class="c21-tour">
      <article v-for="item in tour" :key="item.ticket" class="c21-tour-item">
        <h4 class="c21-tour-title"><span class="c21-tour-ticket">{{ item.ticket }}</span> {{ item.title }}</h4>
        <p class="c21-tour-text" v-html="item.text" />
        <CodeBlock v-if="item.code" :code="item.code" :lang="item.lang ?? 'js'" :file="item.ticket" :numbers="false" />
      </article>
    </div>
    <Callout kind="why" title="Where your repo goes past the prototype">
      <ul>
        <li><code>serveStudio</code> refuses to start with no lock, where the prototype’s served the studio open.</li>
        <li>The page is locked by the handler itself, for every host, not by a gate each host puts in front.</li>
        <li>Serving a folder is <code>@munsonlabs/sitefolder</code>, needing nothing but Node, in place of Hono; a missing script is a 404, never the page.</li>
        <li>Every app’s config is worked out from its own file, so it builds the same from any folder.</li>
        <li>The second example names no real product, and the agnostic check covers the examples too.</li>
      </ul>
    </Callout>
    <p>
      That’s milestone 9. The studio runs anywhere, behind a lock; an app’s widgets are checked from its own folder; an
      app that was there first takes Curlytail in one line; and a build is checked against every environment before it
      goes live.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="21" />
  <SolutionPeek
    :milestone="21"
    :files="[
      'packages/server/src/auth/basicAuth.ts',
      'packages/server/src/handler.ts',
      'packages/third-party/sitefolder/src/siteFolder.ts',
      'packages/server/src/node/serveStudio.ts',
    ]"
  />
  <CompareReal :files="compareServer" root="packages/server/src" />
  <CheckYourself :questions="questions" />

  <h2>The end of the road</h2>
  <p>
    That’s the tutorial: every milestone of Curlytail, 0 to 9, built by you, each with its tests green. End to end, you
    have:
  </p>
  <dl class="c21-built">
    <template v-for="[title, text] in built" :key="title">
      <dt>{{ title }}</dt>
      <dd>{{ text }}</dd>
    </template>
  </dl>
  <p>
    A widget made in your studio, by hand or by a model, checked against the app it’s for, released, made live, and drawn
    by readers on a phone, from a server you can run anywhere.
  </p>
  <Callout kind="tip" title="Where to go next">
    <ul>
      <li>
        <strong>What doesn’t work yet.</strong> <code>docs/improvements.md</code>’s Known gaps: one login for everyone,
        two Node servers on one bucket, a webview served by the studio reaching a native app, <code>validate</code> and
        components kept in another file. Each is a ticket waiting to be written.
      </li>
      <li>
        <strong>What’s later.</strong> Its Later list: contract tests from real releases, before and after as you publish,
        people with their own logins and roles, backups, <code>npm create curlytail</code>, a hosted MCP server.
      </li>
      <li>
        <strong>What this tutorial only toured.</strong> Each ticket’s References name the prototype’s files; read them,
        build what a chapter showed you only in the tour, and answer its Understand it questions in your pull request.
      </li>
    </ul>
  </Callout>
</template>

<style scoped>
.c21-tour {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.c21-tour-item {
  min-width: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c21-tour-title {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
}
.c21-tour-ticket {
  margin-right: 0.35rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 700;
}
.c21-tour-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}
.c21-tour-item :deep(pre) {
  margin-bottom: 0;
}
.c21-built {
  display: grid;
  grid-template-columns: minmax(0, 11rem) minmax(0, 1fr);
  gap: 0.5rem 1rem;
  margin: 1rem 0 1.5rem;
}
.c21-built dt {
  font-weight: 700;
}
.c21-built dd {
  margin: 0;
  color: var(--muted);
}
@media (max-width: 640px) {
  .c21-built {
    grid-template-columns: minmax(0, 1fr);
  }
  .c21-built dd {
    margin-bottom: 0.5rem;
  }
}
</style>
