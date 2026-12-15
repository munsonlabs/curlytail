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
import C12Studio from './parts/C12Studio.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 12's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(12, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, at) => from + at)

const folders = `workspace/
  packages/
    core/                         @curlytail/core, as before
    editor/                       @curlytail/editor: package.json, src/
      src/
        state/                    createStudio: what every part shares
        canvas/                   the widget, drawn, to click on
        props/                    the picked block's props
        json/                     the widget as JSON, and its issues
  apps/
    studio/                       the studio you run: package.json, index.html, src/
  examples/stories/               as before`

const editorPackage = `{
  "name": "@curlytail/editor",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "description": "A tiny editor for Curlytail widgets, as a component: the canvas, a block's props, the widget as JSON, what's wrong with it, and undo.",
  "exports": {
    ".": "./src/index.ts"
  },
  "dependencies": {
    "@curlytail/core": "*"
  },
  "peerDependencies": {
    "vue": ">=3"
  }
}`

const appPackage = `{
  "name": "studio",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "description": "The studio, with the stories kit: its widgets to edit, its sample stories to draw them with.",
  "dependencies": {
    "@curlytail/core": "*",
    "@curlytail/editor": "*",
    "stories-kit": "*"
  }
}`

const appHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Curlytail studio</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"><\/script>
  </body>
</html>`

const tree = lines('packages/core/src/definitions/tree.ts')
const editing = lines('packages/core/src/editing.ts', 1, 2)
const stateTop = lines('packages/editor/src/state/createStudio.ts', 1, 38)
const stateEdits = lines('packages/editor/src/state/createStudio.ts', 40, 96)
const sampleFor = lines('packages/editor/src/canvas/sampleFor.ts')
const canvas = lines('packages/editor/src/canvas/StudioCanvas.vue', 1, 31)
const propsEdit = lines('packages/editor/src/props/propsEdit.ts')
const propField = lines('packages/editor/src/props/PropValueField.vue', 1, 32)
const propsPanel = lines('packages/editor/src/props/PropsPanel.vue', 1, 32)
const jsonText = lines('packages/editor/src/json/jsonText.ts')
const jsonPanel = lines('packages/editor/src/json/JsonPanel.vue', 1, 37)
const issueRow = lines('packages/editor/src/json/IssueRow.vue', 1, 13)
const issuesList = lines('packages/editor/src/json/IssuesList.vue', 1, 17)
const studio = lines('packages/editor/src/CurlytailStudio.vue', 1, 55)
const studioIndex = lines('packages/editor/src/index.ts')
const appVue = lines('apps/studio/src/App.vue')
const appMain = lines('apps/studio/src/main.ts')

const run = `npm run app studio                    # your studio, at http://localhost:5310
npm run app studio -- --solution 12   # milestone 12's`

const mapping = `your workspace/              curlytail-prototype
  packages/core              packages/core              the same folders, with more in each
  packages/editor            packages/studio            the editor every studio shares; modules add the rest
  apps/studio                apps/studio                which modules a studio has, its server, its deploy
  examples/stories           examples/stories           the kit, the feed, a webview, extensions
                             packages/server            the API: libraries, drafts, publishing
                             packages/workspace         the studio's pages, hosting the modules
                             packages/modules/*         inspector, layouts, releases, app-builds, ai…`

const files = [
  { path: 'packages/core/src/definitions/tree.ts', change: 'edit', note: 'pathTo, parentOf, clone' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'export them' },
  { path: 'packages/editor/package.json', change: 'new', note: '@curlytail/editor' },
  { path: 'packages/editor/src/index.ts', change: 'new' },
  { path: 'packages/editor/src/state/createStudio.ts', change: 'new', note: 'createStudio, provideStudio, useStudio' },
  { path: 'packages/editor/src/canvas/sampleFor.ts', change: 'new' },
  { path: 'packages/editor/src/canvas/StudioCanvas.vue', change: 'new' },
  { path: 'packages/editor/src/props/propsEdit.ts', change: 'new', note: 'fieldValue, setProp' },
  { path: 'packages/editor/src/props/PropValueField.vue', change: 'new' },
  { path: 'packages/editor/src/props/PropsPanel.vue', change: 'new' },
  { path: 'packages/editor/src/json/jsonText.ts', change: 'new', note: 'jsonOf, definitionFrom' },
  { path: 'packages/editor/src/json/JsonPanel.vue', change: 'new' },
  { path: 'packages/editor/src/json/IssueRow.vue', change: 'new' },
  { path: 'packages/editor/src/json/IssuesList.vue', change: 'new' },
  { path: 'packages/editor/src/CurlytailStudio.vue', change: 'new' },
  { path: 'apps/studio/package.json', change: 'new', note: 'studio' },
  { path: 'apps/studio/index.html', change: 'new' },
  { path: 'apps/studio/src/main.ts', change: 'new' },
  { path: 'apps/studio/src/App.vue', change: 'new' },
]

const tasks = [
  {
    id: 'editor-folders',
    text: 'Make the folders: <code>packages/editor/src/</code> with <code>state/</code>, <code>canvas/</code>, <code>props/</code> and <code>json/</code>, and <code>apps/studio/src/</code>. Give <code>@curlytail/editor</code> and <code>studio</code> their <code>package.json</code>.',
  },
  { id: 'editor-tree', text: 'Add <code>pathTo</code>, <code>parentOf</code> and <code>clone</code> to core’s <code>definitions/tree.ts</code>, and export them from <code>editing.ts</code>.' },
  {
    id: 'editor-state',
    text: 'Write <code>state/createStudio.ts</code>: the open widget and node, <code>apply</code> on a copy, <code>undo</code> and <code>redo</code>, the issues, and <code>provideStudio</code> and <code>useStudio</code>.',
    hint: 'Keep <code>widgets</code>, <code>past</code> and <code>future</code> in <code>shallowRef</code>s and replace them, never push into them: the definitions stay plain, and every edit is a new list.',
  },
  { id: 'editor-canvas', text: 'Write <code>canvas/sampleFor.ts</code> and <code>StudioCanvas.vue</code>: a click picks the nearest <code>[data-node-id]</code> and runs no action.' },
  { id: 'editor-props', text: 'Write <code>props/propsEdit.ts</code>, <code>PropValueField.vue</code> and <code>PropsPanel.vue</code>: a field for each prop of the picked block’s spec.' },
  {
    id: 'editor-json',
    text: 'Write <code>json/jsonText.ts</code>, <code>JsonPanel.vue</code>, <code>IssueRow.vue</code> and <code>IssuesList.vue</code>.',
    hint: 'When the widget changes, leave the text alone if it already says the same widget: otherwise the box rewrites itself under the reader’s cursor as they type.',
  },
  { id: 'editor-studio', text: 'Write <code>CurlytailStudio.vue</code> and <code>index.ts</code>, and run <code>npm run check 12</code>.' },
  { id: 'editor-app', text: 'Write <code>apps/studio</code>: <code>index.html</code>, <code>src/main.ts</code> and <code>src/App.vue</code>.' },
  { id: 'editor-run', text: 'Run it: <code>npm run app studio</code>. Click the headline, make it a caption, undo it.' },
]

const compareCore = [
  {
    path: 'definitions/tree.js',
    adds: [
      'The same functions, put to work: the inspector module moves and drops blocks among their siblings with <code>parentOf</code>, and its layers panel opens down to the picked block with <code>pathTo</code>.',
    ],
  },
]

const compareStudio = [
  {
    path: 'state/createStudio.js',
    adds: [
      'Edits still go through one <code>apply</code>, from a shared editable document (<code>useEditableDocument</code>) that keeps one history across the panels and the JSON.',
      'Widgets are brought up to the kit as they’re opened (<code>updateToKit</code>), and the new list handed back, so saved drafts catch up with renames.',
      'The preview, panels, plugins, the actions log and the library’s look are each a composable of their own in <code>state/</code>, <code>canvas/</code> and <code>shell/</code>.',
    ],
  },
  {
    path: 'CurlytailStudio.vue',
    adds: [
      'Takes the library’s look (<code>vars</code>) and icons, the app’s <code>context</code>, plugins, and which block to select as it opens.',
      'Modules add pages, panels and parts at the workspace’s places, so the studio here is only what every studio shares.',
    ],
  },
  {
    path: 'canvas/StudioCanvas.vue',
    adds: [
      'Several frames side by side (widths, variants, schemes), with zoom and pan.',
      'Picking by click is the inspector module’s (<code>useCanvasSelection</code>): the same <code>closest(\'[data-node-id]\')</code>, with a pointer that switches between trying the widget and selecting in it.',
    ],
  },
  {
    path: 'json/JsonPanel.vue',
    adds: [
      'A CodeMirror editor, loaded only when JSON is first shown, with each issue underlined at its node.',
      'Says whether the text applies as you type, or why it isn’t applied.',
    ],
  },
  {
    path: 'props/PropsPanel.vue',
    adds: [
      'In the prototype this edits a <em>component’s</em> own props (its type, default and example). A block’s fields live in the inspector module, each fixed or bound to data.',
    ],
  },
  {
    path: 'page/sampleFor.js',
    adds: ['The same rule, the first sample a widget’s <code>match</code> takes; a component draws on any sample, as it has no match.'],
  },
]

const questions = [
  {
    q: 'Why does every edit go through one <code>apply</code>?',
    a: 'Because then there’s one place that knows a change happened. It keeps what was there for undo, replaces the widget in a new list for the app, and every part (canvas, props, JSON, issues) reads <code>studio.selected</code>, so they can’t disagree. Three parts each changing the widget their own way would each need their own undo, and would drift apart.',
  },
  {
    q: 'Why does <code>apply</code> change a copy rather than the widget itself?',
    a: 'The old widget has to stay as it was, for undo to bring back, and for the app, which still holds it. A new object also tells Vue and the app that something changed, by identity, with no deep watching.',
  },
  {
    q: 'How does a click on the canvas know which node it hit?',
    a: 'Since chapter 1, <code>WidgetNode</code> has put <code>data-node-id</code> on every block it draws. The canvas listens in the capture phase, finds the nearest element with one (<code>closest</code>), and stops the click there, so the widget’s own action never runs. The editor needs no hooks inside the renderer at all.',
  },
  {
    q: 'Why does the JSON panel leave its text alone when the widget it says is the same?',
    a: 'Typing in it applies each edit, which changes <code>studio.selected</code>, which the panel watches. Rewriting the text then would reformat it under the cursor while someone types. It rewrites only when the change came from elsewhere: a prop, undo, another widget.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      So far you’ve written every widget by hand, as JSON. The people who change widgets day to day want to click the
      headline, pick “caption”, see it drawn, and undo it when it’s wrong. That means three views of one widget (the drawing,
      a panel of its props, its JSON) and a way back. Let each view change the widget its own way, and they drift apart, and
      there’s no single list of what changed to undo.
    </p>
  </Callout>

  <p>
    So a studio has <strong>one state</strong>, <code>createStudio</code>, that every part reads, and <strong>one way to
    change it</strong>, <code>apply</code>: it makes the next widget from a copy and keeps the one it replaced. The canvas,
    the props panel and the JSON panel all read the same <code>selected</code> widget, so they agree, and undo is a list of
    widgets to put back. The canvas needs nothing from the renderer to know what was clicked: every block has carried its
    <code>data-node-id</code> since chapter 1.
  </p>

  <h2>Build it</h2>

  <Step :n="1" title="An editor package, and an app to run it">
    <p>
      The editor is a package of its own, <code>@curlytail/editor</code>, beside core, so an app that only draws widgets
      never installs it. The studio you run is an app in <code>apps/studio</code> that mounts it. Make these folders:
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
    <CodeBlock :code="editorPackage" lang="json" file="packages/editor/package.json" />
    <CodeBlock :code="appPackage" lang="json" file="apps/studio/package.json" />
    <CodeBlock :code="appHtml" lang="vue" file="apps/studio/index.html" />
    <CodeBlock :code="appMain" file="apps/studio/src/main.ts" />
    <Callout kind="tip" title="Where this is in the prototype">
      <p>
        The same two places, by older names. The prototype’s <code>packages/studio</code>, <code>@curlytail/studio</code>, is
        your editor, with <code>CurlytailStudio.vue</code> and folders named as yours are (<code>state/</code>, <code>canvas/</code>,
        <code>props/</code>, <code>json/</code>) among many more. Its <code>apps/studio</code> is the studio that’s deployed:
        it lists the modules it has, and runs them with <code>createStudioApp</code> from <code>@curlytail/workspace</code>.
      </p>
    </Callout>
  </Step>

  <Step :n="2" title="What an editor needs from a tree">
    <p>
      Core’s <code>definitions/tree.ts</code> gets three helpers an editor uses: <code>pathTo</code>, the ids from the root
      down to a node (for a breadcrumb, or opening a tree of layers to it); <code>parentOf</code>, the node holding another
      (for moving one among its siblings); and <code>clone</code>, a deep copy to edit.
    </p>
    <CodeBlock :code="tree" file="packages/core/src/definitions/tree.ts" :added="range(25, 49)" />
    <CodeBlock :code="editing" file="packages/core/src/editing.ts" :added="[2]" />
    <p>
      <code>clone</code> goes through JSON on purpose: a definition is plain JSON, and inside Vue it often arrives wrapped
      in a reactive proxy, which <code>structuredClone</code> refuses. Your tiny editor uses only <code>clone</code>; the
      other two are for the features you’ll add next.
    </p>
  </Step>

  <Step :n="3" title="The studio’s state">
    <p>
      <code>createStudio({ kit, widgets, selectedId })</code> holds what every part shares: the widgets, which one is open,
      which node in it is picked, and what’s wrong with it.
    </p>
    <CodeBlock :code="stateTop" file="packages/editor/src/state/createStudio.ts" />
    <ul>
      <li>
        <code>selected</code> is the open widget, found by id; <code>selectedNode</code> the picked node in it, by id,
        with <code>findNode</code>. Both are worked out, never stored, so they’re never stale.
      </li>
      <li><code>issues</code> is chapter 8’s <code>validateDefinition</code>, worked out again whenever the widget changes.</li>
      <li><code>select</code> opens another widget, with nothing picked and nothing to undo; <code>selectNode</code> picks a node.</li>
      <li>
        <code>write</code> puts a widget in the open one’s place, in a new list, and follows its id, in case an edit
        renamed it.
      </li>
    </ul>
  </Step>

  <Step :n="4" title="One way to change it, and undo">
    <CodeBlock :code="stateEdits" file="packages/editor/src/state/createStudio.ts" />
    <p>
      <code>apply</code> takes the next widget, or a function given a <code>clone</code> of the current one to change. Either
      way, the widget it replaces goes on <code>past</code>, <code>future</code> is cleared, and the new one is written.
      <code>undo</code> and <code>redo</code> move widgets between the two lists. Last, it all goes in one
      <code>reactive</code>, shared with every part below by <code>provideStudio</code> and found with
      <code>useStudio</code>.
    </p>
    <Callout kind="why">
      <p>
        Every edit, from any part, goes through <code>apply</code>. So undo covers them all, in order, whichever panel made
        them; the app is handed one new list per edit; and the canvas, props and JSON can’t fall out of step, as none keeps
        a copy of its own. Each one reads <code>studio.selected</code> and asks <code>apply</code> to change it.
      </p>
    </Callout>
    <Callout kind="tip">
      <p>
        The kit goes in a <code>shallowRef</code> because <code>reactive</code> wraps whatever it holds, deeply: a kit’s
        blocks hold Vue components, which must never be made reactive. A ref inside a <code>reactive</code> is unwrapped, so
        parts still read <code>studio.kit</code>.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="The canvas: click to pick">
    <p>
      The canvas draws the open widget with real data: the first sample whose <code>match</code> takes it, using chapter 5’s
      <code>matchDefinition</code>.
    </p>
    <CodeBlock :code="sampleFor" file="packages/editor/src/canvas/sampleFor.ts" />
    <CodeBlock :code="canvas" lang="vue" file="packages/editor/src/canvas/StudioCanvas.vue (script and template)" />
    <p>
      <code>@click.capture</code> hears a click on its way <em>down</em>, before any block does. <code>pick</code> finds
      the nearest element with a <code>data-node-id</code>, stops the click from reaching it, and picks that node. The
      picked node’s outline is a CSS rule for its id, as the canvas doesn’t draw the node itself; <code>JSON.stringify</code>
      quotes the id safely in the selector.
    </p>
    <Callout kind="why">
      <p>
        Selecting by <code>data-node-id</code> keeps the editor out of the renderer. <code>&lt;Widget&gt;</code> draws
        exactly as it does in an app, with no editor mode and no hooks; the editor only reads the ids already on the page,
        and catches the click first, so a Save button or an “open the story” action never runs while you’re editing.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="The props panel, from the block’s spec">
    <p>
      Every block has said what props it takes since chapter 1: its <code>spec</code>. So the panel needs no form per block.
      It draws one field for each prop, by type. Two plain functions first, in a <code>.js</code> where a test can reach
      them:
    </p>
    <CodeBlock :code="propsEdit" file="packages/editor/src/props/propsEdit.ts" />
    <p>
      <code>fieldValue</code> turns what a field gives (always text) into the prop’s type. <code>setProp</code> changes one
      prop on a copy, and takes it out when it’s emptied, so the JSON says only what was chosen and the block’s default does
      the rest. One field:
    </p>
    <CodeBlock :code="propField" lang="vue" file="packages/editor/src/props/PropValueField.vue (script and template)" />
    <p>
      A tick for a boolean, a menu for an enum, a box for the rest. A bound prop says so: what’s typed shows only until the
      data has a value. And the panel, one field per prop of the picked block, each change an <code>apply</code>:
    </p>
    <CodeBlock :code="propsPanel" lang="vue" file="packages/editor/src/props/PropsPanel.vue (script and template)" />
  </Step>

  <Step :n="7" title="The JSON panel">
    <p>The same widget as text, to read or type into. Turning text into a widget is a plain function, which says why it can’t:</p>
    <CodeBlock :code="jsonText" file="packages/editor/src/json/jsonText.ts" />
    <CodeBlock :code="jsonPanel" lang="vue" file="packages/editor/src/json/JsonPanel.vue (script and template)" />
    <p>
      Each keystroke that makes a widget is applied, so the canvas follows as you type. One that doesn’t says why, and the
      last good widget stays drawn. When the widget changes from elsewhere (a prop, undo, another widget opened), the text
      follows, unless it already says the same widget, so typing is never rewritten under the cursor.
    </p>
  </Step>

  <Step :n="8" title="Issues">
    <p>
      <code>studio.issues</code> is already worked out; the list only shows it. An issue at a node has a button that picks
      that node, so its props are a click away.
    </p>
    <CodeBlock :code="issueRow" lang="vue" file="packages/editor/src/json/IssueRow.vue (script and template)" />
    <CodeBlock :code="issuesList" lang="vue" file="packages/editor/src/json/IssuesList.vue (script and template)" />
  </Step>

  <Step :n="9" title="Put it together: CurlytailStudio">
    <p>
      <code>&lt;CurlytailStudio&gt;</code> makes the state, provides it, and lays the parts out: a bar to pick a widget and
      undo, the canvas, and the panels beside it.
    </p>
    <CodeBlock :code="studio" lang="vue" file="packages/editor/src/CurlytailStudio.vue (script and template)" />
    <p>
      The app keeps the widgets, not the editor: each edit emits <code>update:widgets</code> with the new list, so an app
      can save it, publish it, or bind it with <code>v-model:widgets</code>. The entry exports the component and the state,
      for an app that wants parts of its own:
    </p>
    <CodeBlock :code="studioIndex" file="packages/editor/src/index.ts" />
  </Step>

  <Step :n="10" title="Run your studio">
    <p>The app mounts it with the stories kit from chapter 10, its widgets and its samples:</p>
    <CodeBlock :code="appVue" lang="vue" file="apps/studio/src/App.vue" />
    <CodeBlock :code="run" lang="sh" file="terminal" :numbers="false" />
    <p>
      Pick the article card, click its headline, and make it a caption. Type in the JSON. Break it on purpose (a
      <code>"type": "Hologram"</code>) and watch the issue appear, then click its node. Undo all of it.
    </p>
  </Step>

  <C12Studio />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="12" />
  <SolutionPeek
    :milestone="12"
    :files="[
      'packages/core/src/definitions/tree.ts',
      'packages/core/src/editing.ts',
      'packages/editor/src/state/createStudio.ts',
      'packages/editor/src/canvas/sampleFor.ts',
      'packages/editor/src/canvas/StudioCanvas.vue',
      'packages/editor/src/props/propsEdit.ts',
      'packages/editor/src/props/PropValueField.vue',
      'packages/editor/src/props/PropsPanel.vue',
      'packages/editor/src/json/jsonText.ts',
      'packages/editor/src/json/JsonPanel.vue',
      'packages/editor/src/json/IssueRow.vue',
      'packages/editor/src/json/IssuesList.vue',
      'packages/editor/src/CurlytailStudio.vue',
      'packages/editor/src/index.ts',
      'apps/studio/src/main.ts',
      'apps/studio/src/App.vue',
    ]"
  />
  <CompareReal :files="compareCore" />
  <CompareReal :files="compareStudio" root="packages/studio/src" />
  <CheckYourself :questions="questions" />

  <h2>Where to go from here</h2>
  <p>
    That’s the whole road: widgets as JSON, drawn with an app’s own kit, interactive, checked, themed, published a widget at
    a time, read for years, and edited by clicking. Your <code>workspace</code> is a smaller Curlytail, and it’s laid out as
    the prototype is:
  </p>
  <CodeBlock :code="mapping" lang="sh" file="your repo, and the prototype’s" :numbers="false" />
  <p>So every next step is adding a feature to a file or a folder you already have. The ones worth doing next, roughly in order:</p>
  <ul>
    <li>
      <strong>Modules.</strong> The prototype’s studio is the part you just built plus modules, each a feature a studio can
      leave out: the inspector (layers, dragging blocks, a design panel), layouts, releases, app builds, the AI. Each
      imports the foundation and never another module.
    </li>
    <li>
      <strong>The server.</strong> <code>packages/server</code> keeps libraries and their drafts, so an edit is saved, not
      lost on reload, and serves what’s published.
    </li>
    <li>
      <strong>Publishing for real.</strong> Your <code>publish.ts</code> becomes a release that never changes, and a channel
      (Live, Preview) that points at one, checked against the app it’s for before it goes out (chapter 11’s builds).
    </li>
    <li>
      <strong>Deploying.</strong> The studio is a static page, and <code>packages/server</code> its API, run where it’s
      hosted (a Cloudflare Pages Function, or any Node host), locked behind a login, with <code>/published/</code> open to
      apps. The stories feed is deployed on its own, its kit installed beside it for a studio to load by that address, and
      reads what the studio published, from the address it’s built with.
    </li>
  </ul>
  <p>
    Open the prototype beside your repo, pick one, and grow your version toward it: the same files, the same names, a feature
    at a time.
  </p>
</template>
