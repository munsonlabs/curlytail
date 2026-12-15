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
import C10Publication from './parts/C10Publication.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 10's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(10, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const format = lines('packages/core/src/library/format.ts')
const library = lines('packages/core/src/library/library.ts', 1, 21)
const libraryJson = `{
  "format": "blocks-library",
  "version": 1,
  "kit": "stories",
  "publishedAt": "2026-11-27T09:00:00.000Z",
  "widgets": [{ "id": "article-card", … }, { "id": "pull-quote", … }, { "id": "briefing", … }]
}`
const load = lines('packages/core/src/library/library.ts', 43, 93)
const publish = lines('packages/core/src/library/library.ts', 23, 41)
const indexJson = `{
  "format": "blocks-index",
  "version": 1,
  "kit": "stories",
  "publishedAt": "2026-11-27T09:00:00.000Z",
  "widgets": [
    { "id": "article-card", "name": "Article card", "match": [{ "path": "type", "op": "equals", "value": "article" }], "file": "widgets/article-card.kq5uzj.json" },
    { "id": "pull-quote", "name": "Pull quote", "match": [{ "path": "type", "op": "equals", "value": "quote" }], "file": "widgets/pull-quote.51hkgn.json" },
    { "id": "briefing", "name": "Briefing", "match": [{ "path": "type", "op": "equals", "value": "briefing" }], "file": "widgets/briefing.jz8ae8.json" }
  ]
}`
const loaderIndex = lines('packages/core/src/library/loader.ts', 1, 51)
const loaderWidgets = lines('packages/core/src/library/loader.ts', 53, 91)
const entry = lines('packages/core/src/index.ts')
const editing = lines('packages/core/src/editing.ts')

const folders = `workspace/
  packages/core/                  @curlytail/core, as before
  examples/
    stories/                      the stories example: package.json
      packages/
        kit/                      stories-kit: package.json, src/
      apps/
        feed/                     stories-feed: package.json, index.html, publish.ts, src/`

const storiesPackage = `{
  "name": "stories",
  "private": true,
  "type": "module",
  "description": "Your first app: a small kit for news stories (packages/kit), and the feed that draws its published library (apps/feed)."
}`

const kitPackage = `{
  "name": "stories-kit",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "description": "A small Curlytail kit for news stories: two sources (the story, and what a reader can do with it), three widgets, and sample stories.",
  "exports": {
    ".": "./src/index.ts"
  },
  "dependencies": {
    "@curlytail/core": "*"
  }
}`

const feedPackage = `{
  "name": "stories-feed",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "description": "A news feed that draws its stories with a published Curlytail library, loading a widget only when a story needs it.",
  "dependencies": {
    "@curlytail/core": "*",
    "stories-kit": "*"
  }
}`

const sources = lines('examples/stories/packages/kit/src/sources.ts')
const kitIndex = lines('examples/stories/packages/kit/src/index.ts')
const widgetsIndex = lines('examples/stories/packages/kit/src/widgets/index.ts')
const articleCard = `{
  "version": 2,
  "id": "article-card",
  "name": "Article card",
  "match": [{ "path": "type", "op": "equals", "value": "article" }],
  "root": {
    "id": "card",
    "type": "Card",
    "on": { "click": "actions.open" },
    "children": [
      { "id": "section", "type": "Text", "slot": "header", "props": { "variant": "caption" }, "bind": { "text": "story.section" } },
      { "id": "breaking", "type": "Text", "slot": "header", "if": "story.isBreaking", "props": { "text": "Breaking", "variant": "caption" } },
      { "id": "title", "type": "Text", "props": { "variant": "title" }, "bind": { "text": "story.title" } },
      { "id": "summary", "type": "Text", "bind": { "text": "story.summary" } },
      { "id": "time", "type": "Text", "slot": "footer", "props": { "variant": "caption" }, "bind": { "text": "story.ago" } },
      {
        "id": "save",
        "type": "Button",
        "slot": "footer",
        "props": { "label": "Save" },
        "bind": { "active": "story.isSaved" },
        "on": { "click": "actions.toggleSave" }
      }
    ]
  },
  "variants": [{ "id": "narrow", "when": { "size": ["narrow"] }, "overrides": { "summary": { "hidden": true } } }]
}`

const publishScript = lines('examples/stories/apps/feed/publish.ts')
const feedApp = lines('examples/stories/apps/feed/src/App.vue', 1, 45)
const feedMain = lines('examples/stories/apps/feed/src/main.ts')
const feedHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Stories</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"><\/script>
  </body>
</html>`

const run = `npm run app feed                                         # publishes, then serves the feed at http://localhost:5310
node scripts/run.js workspace/examples/stories/apps/feed/publish.ts   # only the publishing`

const files = [
  { path: 'packages/core/src/library/format.ts', change: 'new', note: 'hashText, LibraryError' },
  { path: 'packages/core/src/library/library.ts', change: 'new', note: 'createLibrary, loadLibrary, createPublication' },
  { path: 'packages/core/src/library/loader.ts', change: 'new', note: 'createLibraryLoader' },
  { path: 'packages/core/src/index.ts', change: 'edit', note: 'createLibraryLoader, LibraryError' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'createLibrary, createPublication, loadLibrary' },
  { path: 'examples/stories/package.json', change: 'new' },
  { path: 'examples/stories/packages/kit/package.json', change: 'new', note: 'stories-kit' },
  { path: 'examples/stories/packages/kit/src/index.ts', change: 'new', note: 'storiesKit' },
  { path: 'examples/stories/packages/kit/src/sources.ts', change: 'new' },
  { path: 'examples/stories/packages/kit/src/samples.ts', change: 'new' },
  { path: 'examples/stories/packages/kit/src/widgets/index.ts', change: 'new' },
  { path: 'examples/stories/packages/kit/src/widgets/article-card.json', change: 'new' },
  { path: 'examples/stories/packages/kit/src/widgets/pull-quote.json', change: 'new' },
  { path: 'examples/stories/packages/kit/src/widgets/briefing.json', change: 'new' },
  { path: 'examples/stories/apps/feed/package.json', change: 'new', note: 'stories-feed' },
  { path: 'examples/stories/apps/feed/.gitignore', change: 'new', note: 'public/published/' },
  { path: 'examples/stories/apps/feed/index.html', change: 'new' },
  { path: 'examples/stories/apps/feed/publish.ts', change: 'new' },
  { path: 'examples/stories/apps/feed/src/main.ts', change: 'new' },
  { path: 'examples/stories/apps/feed/src/App.vue', change: 'new' },
]

const tasks = [
  {
    id: 'libraries-folders',
    text: 'Make the folders: <code>packages/core/src/library/</code>, and <code>examples/stories/</code> with <code>packages/kit/src/widgets/</code> and <code>apps/feed/src/</code>. Give <code>stories</code>, <code>stories-kit</code> and <code>stories-feed</code> their <code>package.json</code>.',
  },
  { id: 'libraries-format', text: 'Write <code>library/format.ts</code>: the index’s format and version, <code>LibraryError</code>, <code>hashText</code> and <code>hasVars</code>.' },
  {
    id: 'libraries-library',
    text: 'Write <code>createLibrary</code> and <code>loadLibrary</code> in <code>library/library.ts</code>: keep what validates, skip the rest with its issues, and throw a <code>LibraryError</code> only for what is no library at all.',
    hint: 'Check ids as you go with a <code>Set</code>: the second widget with an id is skipped, not the first.',
  },
  {
    id: 'libraries-publish',
    text: 'Write <code>createPublication</code>: a file a widget, named by <code>hashText</code> of its JSON, then <code>index.json</code>, added last.',
  },
  {
    id: 'libraries-loader',
    text: 'Write <code>library/loader.ts</code>: <code>createLibraryLoader</code>, reading the index, then each widget once, when it’s asked for.',
    hint: 'Keep the request in <code>pending</code> before it answers, so two asks at once share it. Replace <code>loaded</code> with a new <code>Map</code>, rather than changing it, so the <code>shallowRef</code> sees it change.',
  },
  { id: 'libraries-exports', text: 'Export <code>createLibraryLoader</code> and <code>LibraryError</code> from <code>index.ts</code>, and the rest from <code>editing.ts</code>. Run <code>npm run check 10</code>.' },
  { id: 'libraries-kit', text: 'Write the stories kit: <code>sources.ts</code>, <code>index.ts</code>, <code>samples.ts</code>, and the three widgets with <code>widgets/index.ts</code>.' },
  { id: 'libraries-feed', text: 'Write the feed: <code>publish.ts</code>, <code>index.html</code>, <code>src/main.ts</code> and <code>src/App.vue</code>.' },
  { id: 'libraries-run', text: 'Run it: <code>npm run app feed</code>, and watch the network tab load a widget at a time.' },
]

const compare = [
  {
    path: 'library/format.js',
    adds: [
      'The same five exports. Its <code>hashText</code> also makes the kit’s stamp an index can carry (<code>checked</code>), so an app with that very kit needn’t check each widget again.',
    ],
  },
  {
    path: 'library/library.js',
    adds: [
      'A library carries its icon set and its <code>extensions</code>: blocks it adds to the kit, by address, which an app adds before drawing.',
      '<code>createPublication</code> also writes the whole library as one hashed file, puts components in <code>components/</code>, and lists what each widget <code>needs</code>.',
      '<code>loadLibrary</code> skips a widget along with a component it uses that was skipped, and can bring each widget up only <code>to</code> the version a studio writes (next chapter).',
    ],
  },
  {
    path: 'library/loader.js',
    adds: [
      'Split in three: <code>indexSource.js</code> reads the index, <code>entryLoader.js</code> each widget, and the loader joins them.',
      'With a <code>cache</code>, a page opened again draws from the last visit’s index at once, and <code>refresh()</code> takes a newer one, loading what changed before switching, so nothing goes blank.',
      'The library’s layouts and extensions load beside the index, and <code>placing</code> lets a layout place a widget before it’s fetched.',
    ],
  },
  {
    path: 'library/entryLoader.js',
    adds: [
      'The checker itself is imported only when a widget has to be checked: an index stamped with this kit (<code>checked</code>) skips it, so an app’s readers never download it.',
      'Every widget is read through <code>readDefinition</code> before it’s checked (chapter 11).',
    ],
  },
]

const questions = [
  {
    q: 'Why is a widget’s file named by a hash of what’s in it?',
    a: 'A name that changes whenever the content does means a file at a given name never changes. A browser or a CDN can keep it for ever without asking again, and a widget nobody edited keeps its name, so publishing again costs readers nothing for it. Only <code>index.json</code> has to be fetched fresh.',
  },
  {
    q: 'Why does the loader skip a widget that doesn’t validate, rather than fail the whole library?',
    a: 'The library is edited and published long after the app was built. A newer library may use a block an older app doesn’t have. Skipping that widget, with why, lets the app draw everything else; failing would take down a whole feed for one card.',
  },
  {
    q: 'Why is <code>index.json</code> written last?',
    a: 'An app reads the index first and trusts every file it names. Written last, the index never points at a widget file that isn’t there yet, even if an app reads it while publishing is still going on.',
  },
  {
    q: 'How does the feed know which widget a story needs before it has loaded any?',
    a: 'The index carries each widget’s <code>match</code> beside its file. <code>pick(data)</code> runs those matches against the story, so the loader fetches only the one file that story will draw with, or none.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      So far a widget lives in the app’s own code: changing one means building and releasing the app. The whole point of
      widgets as JSON is that an editor changes them and the app shows the change, with no release. So the widgets have to
      live somewhere the app reads them from as it runs. And it can’t be one big file: a feed that shows one kind of story
      shouldn’t download every widget there is, and a change to one widget shouldn’t make readers download all of them
      again.
    </p>
  </Callout>

  <p>
    A <strong>library</strong> is every widget for one kit, in order: the first whose <code>match</code> holds for some data
    draws it. Publishing writes it as an <strong>index</strong> (each widget’s id, its <code>match</code>, and the file it’s
    in) and <strong>one file per widget</strong>, named by a hash of what’s in it. An app reads the index, picks the widget
    each story needs from the matches there, and loads only those files, each once.
  </p>
  <p>
    This chapter writes both halves in <code>packages/core/src/library/</code>, then your first app that uses them: the
    stories example, a kit package and a feed that draws what was published.
  </p>

  <h2>Build it</h2>

  <Step :n="1" title="The format, and a hash">
    <p>
      Start with what both halves share. <code>INDEX_FORMAT</code> and <code>INDEX_VERSION</code> say what a published index
      is, so a reader can tell one when it sees one, and refuse one from a newer Curlytail. <code>LibraryError</code> is
      what’s thrown when something isn’t a library at all. <code>hasVars</code> says whether a library has a look of its
      own (chapter 9’s token values).
    </p>
    <CodeBlock :code="format" file="packages/core/src/library/format.ts" />
    <p>
      <code>hashText</code> is FNV-1a: a few lines, fast, and the same text always gives the same short name. It isn’t for
      security, only for telling one version of a file from another. <code>Math.imul</code> multiplies as 32-bit integers
      would, <code>&gt;&gt;&gt; 0</code> makes the result unsigned, and base 36 keeps it short: <code>kq5uzj</code>.
    </p>
  </Step>

  <Step :n="2" title="A library is a value">
    <p>
      <code>createLibrary</code> puts a kit’s widgets in one object, saying its format and version, which kit it’s for,
      when it was published, and its own look:
    </p>
    <CodeBlock :code="library" file="packages/core/src/library/library.ts" />
    <CodeBlock :code="libraryJson" lang="json" file="a library" :numbers="false" />
    <p>
      Each optional key is spread in only when it has a value, so the JSON says only what’s there. A
      <code>publishedAt</code> given as a <code>Date</code> is written as an ISO string, as JSON can’t hold a date.
    </p>
  </Step>

  <Step :n="3" title="Loading one: keep what draws, skip the rest">
    <p>
      <code>loadLibrary</code> reads a library back for a kit. It takes the JSON, its text, or a plain list of definitions,
      and gives <code>{ widgets, skipped, vars, publishedAt? }</code>:
    </p>
    <CodeBlock :code="load" file="packages/core/src/library/library.ts" />
    <p>
      <code>libraryFrom</code> throws a <code>LibraryError</code> only for input that isn’t a library at all: not JSON, no
      list of widgets, another format, or a newer version than this code reads. Everything else is per widget:
      <code>entryIssues</code> says why one can’t load (it isn’t a definition, its id is taken, or chapter 8’s
      <code>validateDefinition</code> finds an error), and that widget goes in <code>skipped</code> with its errors. A
      warning alone never skips one.
    </p>
    <Callout kind="why">
      <p>
        Skip, don’t fail. A library is edited and published long after the app that reads it was built. Next month’s
        library may use a block this app’s kit doesn’t have yet. Skipping that one widget, with why, means an older app
        still draws everything else, instead of a blank feed over one card.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="Publishing: an index, and a file a widget">
    <p>
      One library file works, but every reader would download every widget, and any edit would change the whole file.
      <code>createPublication</code> writes the files to publish instead, by name:
    </p>
    <CodeBlock :code="publish" file="packages/core/src/library/library.ts" />
    <p>
      Each widget’s JSON goes in <code>widgets/&lt;id&gt;.&lt;hash&gt;.json</code>. The index keeps what the library says
      about itself (<code>about</code>: its kit, when, its look, everything but its format, version and widgets), and for
      each widget only its <code>id</code>, <code>name</code>, <code>match</code> and <code>file</code>:
    </p>
    <CodeBlock :code="indexJson" lang="json" file="published/index.json" :numbers="false" />
    <Callout kind="why">
      <p>
        <strong>Hashed names, so files never change.</strong> A file’s name changes whenever what’s in it does, so a file at
        a given name is the same for ever: browsers and CDNs can cache it for good. Publish again with one widget edited, and
        only that widget gets a new name; readers fetch the new index and that one file.
      </p>
      <p>
        <strong>The index last.</strong> <code>files</code> keeps the order things were added in, and a publisher writes
        them in that order. An app that reads the index halfway through publishing never finds it naming a file that isn’t
        there yet.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="The loader reads the index first">
    <p>
      Now the app’s half, in <code>library/loader.ts</code>. <code>createLibraryLoader(kit, indexUrl, options)</code> starts
      reading the index at once, and gives back refs a template can use:
    </p>
    <CodeBlock :code="loaderIndex" file="packages/core/src/library/loader.ts" />
    <p>
      <code>asIndex</code> refuses what isn’t an index, or one newer than this code reads, with a
      <code>LibraryError</code>. <code>base</code> is the index’s address made whole (against the page’s, in a browser), so
      each widget’s <code>file</code> is found beside it. <code>options.fetch</code> lets a test or a demo answer requests
      itself. <code>ready</code> is a promise of the index; when it fails, <code>error</code> holds why, for the app to show.
    </p>
    <p>
      <code>definitions</code> are the widgets loaded so far, in the index’s order, so <code>&lt;Widget :definitions&gt;</code>
      still draws the first that matches. <code>kit</code> is the app’s kit with the library’s look over its themes
      (<code>withVars</code>, from chapter 9).
    </p>
  </Step>

  <Step :n="6" title="Then a widget only when it’s needed">
    <p>The rest of the loader: loading a widget, once, and checking it as <code>loadLibrary</code> does.</p>
    <CodeBlock :code="loaderWidgets" file="packages/core/src/library/loader.ts, inside createLibraryLoader" />
    <ul>
      <li>
        <code>take</code> validates a loaded widget against the kit. One that draws goes into <code>loaded</code> by its
        file; one that doesn’t goes into <code>skipped</code>, with why, and is never drawn.
      </li>
      <li>
        <code>loadEntry</code> keeps each request in <code>pending</code> by file, so asking twice, even at once, fetches
        once. A request that fails is forgotten, so a later ask can try again.
      </li>
      <li>
        <code>pick(data)</code> answers which widget some data needs from the index’s matches alone: nothing is fetched to
        know it.
      </li>
      <li><code>load(id)</code> loads one by id, and <code>loadFor(data)</code> loads the one <code>pick</code> names, if any.</li>
    </ul>
    <Callout kind="tip">
      <p>
        <code>loaded</code> is a <code>shallowRef</code> of a <code>Map</code>, replaced with a new one on each load rather
        than changed: a <code>shallowRef</code> only sees its value replaced, and the definitions in it stay plain, never
        wrapped in proxies.
      </p>
    </Callout>
  </Step>

  <Step :n="7" title="Export them">
    <p>An app loads a library; only an editor or a publisher makes one. So the two entries split them:</p>
    <CodeBlock :code="entry" file="packages/core/src/index.ts" :added="[3, 4, 5, 6, 13, 14]" />
    <CodeBlock :code="editing" file="packages/core/src/editing.ts" :added="[10]" />
    <p>Now <code>npm run check 10</code> passes. The rest of the chapter is an app that uses it.</p>
  </Step>

  <Step :n="8" title="Make the stories example">
    <p>
      Your first app goes in <code>examples/stories</code>, as it does in the prototype: a <strong>kit package</strong> and the
      <strong>app</strong> that uses it, side by side, each its own package. Make these folders:
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
    <CodeBlock :code="storiesPackage" lang="json" file="examples/stories/package.json" />
    <CodeBlock :code="kitPackage" lang="json" file="examples/stories/packages/kit/package.json" />
    <CodeBlock :code="feedPackage" lang="json" file="examples/stories/apps/feed/package.json" />
    <p>
      The names are what the code imports: <code>stories-kit</code>, like <code>@curlytail/core</code>, points into your
      tree when <code>npm run app</code> runs, so the feed imports the kit by its package name, as a real app would.
    </p>
    <Callout kind="tip" title="Where this is in the prototype">
      <p>
        The prototype’s <code>examples/stories</code> has the same <code>packages/kit</code> (<code>stories-kit</code>) and
        <code>apps/feed</code> (<code>stories-feed</code>). The real kit adds a block of its own (<code>SectionTag</code>),
        layouts and a studio entry (<code>stories-kit/studio</code>). The real feed doesn’t publish its own widgets: it reads
        what a studio published, live, and its <code>vite.config.ts</code> installs the kit beside the page for the studio to
        edit with. There’s also <code>apps/story-page</code>, a webview, and <code>extensions/</code>.
      </p>
    </Callout>
  </Step>

  <Step :n="9" title="The kit, as a package">
    <p>
      The kit is what you built in chapter 3, now in a package of its own. Two sources: <code>story</code> (what a story
      shows) and <code>actions</code> (what a reader can do with it, through the app’s <code>context</code>):
    </p>
    <CodeBlock :code="sources" file="examples/stories/packages/kit/src/sources.ts" />
    <p>
      Its entry makes the kit with both sources and both themes, and passes on its samples and widgets. Its id,
      <code>stories</code>, is what a library says it’s for:
    </p>
    <CodeBlock :code="kitIndex" file="examples/stories/packages/kit/src/index.ts" />
    <p>
      The widgets are JSON files, listed in order. Copy <code>samples.ts</code> (five stories, one a video that no widget
      matches, on purpose), <code>pull-quote.json</code> and <code>briefing.json</code> from the solution. Here’s the article
      card, which uses most of what you’ve built:
    </p>
    <CodeBlock :code="widgetsIndex" file="examples/stories/packages/kit/src/widgets/index.ts" />
    <CodeBlock :code="articleCard" lang="json" file="examples/stories/packages/kit/src/widgets/article-card.json" />
  </Step>

  <Step :n="10" title="Publish, through Vite">
    <p>
      <code>publish.ts</code> is the publisher: it checks every widget against the kit, refuses to publish if one has an
      error, then writes <code>createPublication</code>’s files into the feed’s <code>public/published/</code>, in order,
      the index last:
    </p>
    <CodeBlock :code="publishScript" file="examples/stories/apps/feed/publish.ts" />
    <Callout kind="why">
      <p>
        A kit holds <code>.vue</code> blocks, and Node can’t import a <code>.vue</code> file on its own. So
        <code>publish.ts</code> runs through Vite, which compiles them as it would for a browser:
        <code>node scripts/run.js &lt;file&gt;</code> does that, with <code>@curlytail/core</code> and
        <code>stories-kit</code> pointing into the tree the file is in. <code>public/published/</code> is made, not written,
        so the feed’s <code>.gitignore</code> leaves it out.
      </p>
    </Callout>
  </Step>

  <Step :n="11" title="The feed">
    <p>The feed is a plain Vite app: a page, an entry, and one component.</p>
    <CodeBlock :code="feedHtml" lang="vue" file="examples/stories/apps/feed/index.html" />
    <CodeBlock :code="feedMain" file="examples/stories/apps/feed/src/main.ts" />
    <CodeBlock :code="feedApp" lang="vue" file="examples/stories/apps/feed/src/App.vue (script and template)" />
    <p>
      It makes a loader for <code>published/index.json</code>, and as it mounts asks it to <code>loadFor</code> each story.
      Each story is a <code>&lt;Widget&gt;</code> given the loader’s <code>definitions</code>: it draws nothing until the
      widget its story matches has loaded, then draws it. The video matches no widget, so it never draws and nothing is
      fetched for it. The <code>context</code> is what the kit’s sources read from the app: the saved stories, and what
      opening one does.
    </p>
  </Step>

  <Step :n="12" title="Run it">
    <CodeBlock :code="run" lang="sh" file="terminal" :numbers="false" />
    <p>
      <code>npm run app feed</code> runs <code>publish.ts</code>, then serves the feed. Open the browser’s network tab and
      reload: <code>index.json</code>, then one file for each kind of story on the page. Edit a widget’s JSON, run it again,
      and only that widget’s file has a new name.
    </p>
    <Callout kind="tip" title="Lighter than the real one">
      <p>
        The prototype’s library also carries components (widgets other widgets use), an icon set, layouts and extensions (blocks
        a library adds to the kit). Its index can carry a stamp of the kit it was checked with, so an app with that kit skips
        checking. Its loader can draw from the last visit’s index at once and refresh to a newer one. The idea, an index and a
        hashed file a widget loaded only when needed, is the same.
      </p>
    </Callout>
    <Callout kind="tip" title="Deployed, the feed reads a studio">
      <p>
        Here the feed publishes its own widgets, so it runs on its own. Deployed, it doesn’t: a studio publishes them, and the
        feed is built with the studio’s address (<code>VITE_PUBLISHED</code>) and reads its <code>/published/</code> from
        there. Only the address the loader is given changes; the kit stays in the feed’s bundle.
      </p>
    </Callout>
  </Step>

  <C10Publication />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="10" />
  <SolutionPeek
    :milestone="10"
    :files="[
      'packages/core/src/library/format.ts',
      'packages/core/src/library/library.ts',
      'packages/core/src/library/loader.ts',
      'packages/core/src/index.ts',
      'packages/core/src/editing.ts',
      'examples/stories/packages/kit/src/index.ts',
      'examples/stories/packages/kit/src/sources.ts',
      'examples/stories/packages/kit/src/samples.ts',
      'examples/stories/packages/kit/src/widgets/index.ts',
      'examples/stories/apps/feed/publish.ts',
      'examples/stories/apps/feed/src/main.ts',
      'examples/stories/apps/feed/src/App.vue',
    ]"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
