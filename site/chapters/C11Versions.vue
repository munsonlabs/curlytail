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
import C11ReadOld from './parts/C11ReadOld.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 11's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(11, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const lastSpring = `{ "id": "new", "type": "Sticker", "props": { "text": "New" } }`
const today = `{ type: 'Sticker', props: { label: { type: 'string', default: '', accepts: ['string'] } }, component: Sticker }`

const steps = lines('packages/core/src/formats/steps.ts')
const aStep = `// Not in your repo: what a step would look like, if Stack's gap became a number of pixels.
const DEFINITION_STEPS = [
  {
    from: 2,
    to: 3,
    changes: [{ describe: "Stack's gap is a number", upgrade: (definition) => withGapsAsNumbers(definition) }],
  },
]`
const definitions = lines('packages/core/src/formats/definitions.ts')
const formatsIndex = lines('packages/core/src/formats/index.ts')
const renamedKit = `const kit = createKit({
  blocks: [
    {
      type: 'Sticker',
      props: { label: { type: 'string', default: '', accepts: ['string'], renamedFrom: 'text' } },
      component: Sticker,
    },
  ],
})`
const renamesParts = lines('packages/core/src/definitions/renames.ts', 1, 42)
const renamesWhole = lines('packages/core/src/definitions/renames.ts', 44, 81)
const read = lines('packages/core/src/definitions/read.ts')
const validate = lines('packages/core/src/definitions/validate.ts')
const widget = lines('packages/core/src/render/Widget.vue', 46, 51)
const loader = lines('packages/core/src/library/loader.ts', 65, 75)
const library = lines('packages/core/src/library/library.ts', 51, 62)
const editing = lines('packages/core/src/editing.ts')

const files = [
  { path: 'packages/core/src/formats/steps.ts', change: 'new', note: 'upgradeThrough, versionIssue' },
  { path: 'packages/core/src/formats/definitions.ts', change: 'new', note: 'DEFINITION_VERSION, upgradeDefinition' },
  { path: 'packages/core/src/formats/index.ts', change: 'new', note: 'FORMATS' },
  { path: 'packages/core/src/definitions/renames.ts', change: 'new', note: 'renamedProps' },
  { path: 'packages/core/src/definitions/read.ts', change: 'new', note: 'readDefinition' },
  { path: 'packages/core/src/definitions/validate.ts', change: 'edit', note: 'checks it as it’s read' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'draws it as it’s read' },
  { path: 'packages/core/src/library/library.ts', change: 'edit', note: 'loadLibrary reads through it' },
  { path: 'packages/core/src/library/loader.ts', change: 'edit', note: 'so does the loader' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'FORMATS, readDefinition' },
]

const tasks = [
  { id: 'versions-folders', text: 'Make <code>packages/core/src/formats/</code>.' },
  {
    id: 'versions-steps',
    text: 'Write <code>formats/steps.ts</code>: <code>versionAfter</code>, <code>upgradeThrough</code> and <code>versionIssue</code>.',
    hint: 'Answer the very value you were given whenever there’s nothing to do: callers compare by identity to know whether anything changed.',
  },
  { id: 'versions-definitions', text: 'Write <code>formats/definitions.ts</code> (no steps yet, from version 2) and <code>formats/index.ts</code>’s <code>FORMATS</code>.' },
  {
    id: 'versions-renames',
    text: 'Write <code>definitions/renames.ts</code>: <code>renamedProps</code>, for props, bindings and variants’ overrides.',
    hint: 'Remember each node’s spec by its id as you walk the tree: a variant’s override names a node by id, not by type.',
  },
  { id: 'versions-read', text: 'Write <code>definitions/read.ts</code>: <code>readDefinition</code>, the format’s steps, then the kit’s renames.' },
  {
    id: 'versions-readers',
    text: 'Read through it everywhere: <code>validateDefinition</code>, <code>&lt;Widget&gt;</code>, <code>loadLibrary</code> and the loader. Export <code>FORMATS</code> and <code>readDefinition</code>, and run <code>npm run check 11</code>.',
  },
]

const compare = [
  {
    path: 'formats/steps.js',
    adds: [
      '<code>stepProblems</code>: a format’s steps checked, each going up by one from where the last left off, each change code with a sentence.',
      'A <code>minimum</code>: a widget older than the oldest version still read is refused, “publish it again”, so old steps can retire.',
    ],
  },
  {
    path: 'formats/definitions.js',
    adds: [
      'The steps live apart, in <code>definitionSteps.js</code>, with a fixture of each side of a step that its test reads.',
      '<code>WRITE_DEFINITION_VERSION</code> lags the version read on purpose: a step ships to apps first, and studios write it only once every app they serve reads it.',
    ],
  },
  {
    path: 'formats/index.js',
    adds: [
      '<code>FORMATS</code> also says the oldest version still read (<code>minimum</code>), a layout’s versions, and the <code>features</code> this Curlytail knows.',
      'An app’s installed build says the formats and features it reads in its kit’s manifest, and a studio refuses to release a widget to a build that couldn’t read it (<code>kit/builds.js</code>).',
    ],
  },
  {
    path: 'formats/features.js',
    adds: [
      'A change an older reader would ignore and draw <em>wrong</em> isn’t a step but a <strong>feature</strong>: what’s published says the ones it uses (<code>requires</code>), and a reader that doesn’t know one refuses it.',
    ],
  },
  {
    path: 'definitions/read.js',
    adds: [
      'What it reads is kept by kit and version in a <code>WeakMap</code>, so drawing a widget again costs nothing.',
      '<code>readLayout</code>, the same for layouts, which have format steps of their own.',
    ],
  },
  {
    path: 'definitions/renames.js',
    adds: [
      '<code>namesForBuilds</code>: the other way round. While an installed app hasn’t got a prop’s new name, a release writes the old one, which newer apps still read through <code>renamedFrom</code>.',
      'Walks every part (each node and each variant’s override) through one shared walker, <code>mapParts</code>.',
    ],
  },
]

const questions = [
  {
    q: 'Why not rewrite every published widget when the format changes?',
    a: 'You can’t reach them all. They’re in CDNs and browsers’ caches, in releases that can be rolled back to, in libraries nobody has opened for a year. And an app that hasn’t updated would get JSON it can’t read. Reading old JSON forever, and bringing it up as it’s read, works for every copy everywhere.',
  },
  {
    q: 'What does a reader do with a widget from a newer Curlytail, and why not try to draw it?',
    a: 'It refuses it, with a sentence (“Made with a newer Curlytail…”), and a loader skips it. It can’t know what changed: guessing might draw it wrong, which is worse than not drawing it. Chapter 10’s skipping keeps the rest of the library drawing.',
  },
  {
    q: 'Why does <code>validateDefinition</code> read the widget first?',
    a: 'Because an app will. A widget that says <code>text</code> where the block now says <code>label</code> draws fine once it’s read, so it isn’t wrong. Checking it as written would call a perfectly good old widget broken.',
  },
  {
    q: 'Why must <code>readDefinition</code> give back the very same object when there’s nothing to do?',
    a: '<code>&lt;Widget&gt;</code> reads in a computed, every time it draws. A new object each time would look like a change to Vue and to anything comparing by identity. Giving back the same object makes reading a current widget free, and reading twice the same as reading once.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      A widget published today will be read for years: by today’s app, by an app installed last spring that nobody has
      updated, by next year’s. Last spring the kit’s Sticker block took <code>text</code>; today it takes <code>label</code>.
      Every widget published before that still says <code>text</code>, and today’s app would draw an empty sticker. Curlytail’s
      own format will change too. And you can’t go back and fix what’s published: it’s in caches, in old releases, in
      apps’ hands.
    </p>
  </Callout>
  <CodeBlock :code="lastSpring" lang="json" file="published last spring" :numbers="false" />
  <CodeBlock :code="today" file="the kit’s Sticker, today" :numbers="false" />

  <p>
    So <strong>nothing published is ever rewritten</strong>. Every widget says its <code>version</code>, and every reader
    brings what it reads up to the version it reads, on a copy, each time it reads it: Curlytail’s own format changes as
    <strong>steps</strong> from one version to the next, and a kit’s block says a prop was <code>renamedFrom</code> an old
    name. One function, <code>readDefinition</code>, does both, and everything that reads a widget reads it through that
    function. A widget from a <em>newer</em> Curlytail can’t be brought up, so it’s refused, in a sentence.
  </p>

  <h2>Build it</h2>

  <Step :n="1" title="Steps between versions">
    <p>
      A <strong>step</strong> is <code>{ from, to, changes }</code>, and each change is code: an <code>upgrade(value)</code>
      that answers a new value without touching the one it’s given, and a <code>describe</code> sentence saying what it
      did. <code>formats/steps.ts</code> knows nothing about widgets; it runs any format’s steps:
    </p>
    <CodeBlock :code="steps" file="packages/core/src/formats/steps.ts" />
    <ul>
      <li><code>versionAfter</code> is the newest version a list of steps reaches: the last one’s <code>to</code>.</li>
      <li><code>runSteps</code> makes each change in order, keeping the sentence of each that changed something.</li>
      <li>
        <code>upgradeThrough</code> is the rule. At the version wanted: the same value back. Newer than this code reads: left
        as it is, with a <code>problem</code>. Otherwise every change from its version up, then the new
        <code>version</code> written on the copy.
      </li>
      <li><code>versionIssue</code> is validation’s sentence for a version it won’t draw.</li>
    </ul>
    <p>There are no steps yet. When there is one, it looks like this:</p>
    <CodeBlock :code="aStep" file="an example" :numbers="false" />
  </Step>

  <Step :n="2" title="A widget’s format">
    <p>
      <code>formats/definitions.ts</code> is the widget format’s history: its steps (none), the version it began at (2, the
      version your widgets already say), and the version this code reads, worked out from them. Adding a step raises
      <code>DEFINITION_VERSION</code> by itself.
    </p>
    <CodeBlock :code="definitions" file="packages/core/src/formats/definitions.ts" />
    <Callout kind="why">
      <p>
        <code>WRITE_DEFINITION_VERSION</code> is the version an editor writes, and it lags. A step ships in a Curlytail
        release first, so apps installed with it can read both versions. Only once apps out there read the new one does the
        editor start writing it. Otherwise an editor could publish widgets the apps in readers’ hands can’t read yet.
      </p>
    </Callout>
    <p>And one place that says it all, for an editor or a build to ask:</p>
    <CodeBlock :code="formatsIndex" file="packages/core/src/formats/index.ts" />
  </Step>

  <Step :n="3" title="A kit renames a prop">
    <p>
      A kit’s own blocks change more often than Curlytail’s format. When a block renames a prop, the new prop says what it
      was called:
    </p>
    <CodeBlock :code="renamedKit" file="a kit" :numbers="false" />
    <p>
      <code>definitions/renames.ts</code> reads a widget under the new names. First, the parts: which prop of a block a
      name means, and one node’s (or one override’s) <code>props</code> and <code>bind</code> renamed:
    </p>
    <CodeBlock :code="renamesParts" file="packages/core/src/definitions/renames.ts" />
    <p>
      <code>currentProp</code> answers the name itself if the block still has it, else the prop renamed from it.
      <code>renameValues</code> writes each old name under its new one, unless the new one is already set, which wins.
      <code>renamePart</code> makes a new node only when something was renamed, and a sentence for each rename.
    </p>
    <p>Then the whole widget, its tree and its variants’ overrides:</p>
    <CodeBlock :code="renamesWhole" file="packages/core/src/definitions/renames.ts" />
    <p>
      <code>visit</code> walks the tree, making a new node only where it or a child changed, and remembers each node’s spec
      by id: a variant’s override names a node by its id, so that’s how it finds the block an override is for. When nothing
      was renamed, it hands back the very definition it was given.
    </p>
  </Step>

  <Step :n="4" title="One reader: readDefinition">
    <p>Both together: Curlytail’s steps first, then the kit’s renames.</p>
    <CodeBlock :code="read" file="packages/core/src/definitions/read.ts" />
    <p>
      It answers <code>{ definition, changes, problem? }</code>. A widget with a <code>problem</code> (from a newer Curlytail)
      is left as it is, for validation to refuse. Without a kit, or without a root, there’s nothing to rename. The
      <code>to</code> option is for an editor bringing a widget up only to the version it writes.
    </p>
    <Callout kind="why">
      <p>
        Three promises make it safe to call anywhere, as often as you like: it never changes what it’s given; it answers the
        very same object when there’s nothing to do; and reading what it answered again changes nothing more. So
        <code>&lt;Widget&gt;</code> can call it every time it draws.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="Every reader reads through it">
    <p>
      Validation reads the widget first, as an app will, and its version check now refuses one from a newer Curlytail in
      words that say so. <code>DEFINITION_VERSION</code> moves out of this file into <code>formats/definitions.ts</code>:
    </p>
    <CodeBlock :code="validate" file="packages/core/src/definitions/validate.ts" :added="[2, 5, 6, 10, 11, 12, 14, 15, 17]" />
    <p><code>&lt;Widget&gt;</code> draws the widget as it’s read, whichever way it found it:</p>
    <CodeBlock :code="widget" file="packages/core/src/render/Widget.vue (script)" :added="[1, 2, 3, 4, 5, 6]" />
    <p>
      And both of chapter 10’s loaders bring each widget up before they check it. Each imports <code>readDefinition</code>
      from <code>../definitions/read.ts</code>:
    </p>
    <CodeBlock :code="library" file="packages/core/src/library/library.ts, loadLibrary" :added="[6, 7, 8]" />
    <CodeBlock :code="loader" file="packages/core/src/library/loader.ts, inside createLibraryLoader" :added="[4, 5]" />
    <Callout kind="tip">
      <p>
        Notice what didn’t change: <code>createPublication</code>. Publishing writes the widget as it is. Bringing it up is
        always the reader’s job, so the same file reads right in an app built today and in one built after the next step.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="Export them">
    <p>An editor wants both: <code>FORMATS</code> to know what to write, and <code>readDefinition</code> to open old drafts.</p>
    <CodeBlock :code="editing" file="packages/core/src/editing.ts" :added="[11, 12]" />
  </Step>

  <C11ReadOld />

  <Callout kind="tip" title="What the real system adds">
    <p>
      The prototype goes further in four ways. A change an older reader would quietly draw wrong is a <strong>feature</strong>:
      a widget says the features it <code>requires</code>, and a reader that doesn’t know one refuses it. The version a
      studio <strong>writes lags</strong> the one it reads until the apps it serves catch up. Each app’s installed build
      says what it reads, and a release is <strong>checked against those builds</strong> before it goes out. And while an
      installed app hasn’t got a prop’s new name, a release <strong>writes the old name</strong> for it.
    </p>
  </Callout>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="11" />
  <SolutionPeek
    :milestone="11"
    :files="[
      'packages/core/src/formats/steps.ts',
      'packages/core/src/formats/definitions.ts',
      'packages/core/src/formats/index.ts',
      'packages/core/src/definitions/renames.ts',
      'packages/core/src/definitions/read.ts',
      'packages/core/src/definitions/validate.ts',
      'packages/core/src/render/Widget.vue',
      'packages/core/src/library/library.ts',
      'packages/core/src/library/loader.ts',
      'packages/core/src/editing.ts',
    ]"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
