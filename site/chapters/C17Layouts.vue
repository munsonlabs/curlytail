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
import C17Placing from './parts/C17Placing.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 17's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(17, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/packages/
  core/src/
    definitions/styles.ts, states.ts   a node's style, styleWhen, hover, pressed and focus
    definitions/admit.ts               JSON brought in: admit, admitLayout
    layouts/                           screens, sections, placeItems, pickLayout, resolveLayout, validateLayout, <Layout>
    layout.ts                          @curlytail/core/layout: what an app draws a page with
  modules/inspector/                   @curlytail/inspector: visual editing, its model plain TypeScript
  modules/layouts/                     @curlytail/layouts: a library's Layouts page and <LayoutEditor>
  editor/src/library/                  New, Import and Export`

const looks = `{
  "id": "title", "type": "Text", "bind": { "text": "story.title" },
  "style": { "color": "black" },
  "styleWhen": [{ "if": "story.isBreaking", "style": { "color": "crimson" } }],
  "hover": { "background": "lavender" }
}`
const styles = lines('packages/core/src/definitions/styles.js')
const states = lines('packages/core/src/definitions/states.js')
const nodeLook = lines('packages/core/src/render/WidgetNode.vue', 42, 48)
const nodeTemplate = `<component :is="spec.component" v-if="shown" v-bind="values" :data-node-id="node.id"
  :class="classes.length ? classes : undefined" :style="style" :onClick="onClick">`
const stateCss = `.w-stateful { transition: color 0.15s, background 0.15s, /* … */ }

@media (hover: hover) {
  .w-hover-background:hover {
    background: var(--ws-hover-background) !important;
  }
  /* …one rule for each property a state may change… */
}
.w-focus-background:focus-visible { background: var(--ws-focus-background) !important; }
.w-pressed-background:active { background: var(--ws-pressed-background) !important; }`
const widgetState = `{
  "id": "more", "state": { "open": false },
  "root": { "id": "box", "type": "Stack", "children": [
    { "id": "toggle", "type": "Button", "props": { "label": "More" }, "on": { "click": "state.toggle.open" } },
    { "id": "details", "type": "Text", "if": "state.open", "props": { "text": "Details" } }
  ] }
}`
const rendererState = lines('packages/core/src/render/renderer.js', 21, 39)
const widgetGivesState = lines('packages/core/src/render/Widget.vue', 53, 60)

const layoutShape = `{
  "version": 1, "id": "front",
  "match": [{ "path": "page.section", "op": "equals", "value": "news" }],   // tests on the app's context
  "columns": 12,
  "widths": { "video-card": "full" },                                       // its items take a row of their own
  "sections": [
    { "id": "top", "slots": [
      { "id": "lead", "span": { "sm": 12, "lg": 8 }, "fill": { "where": [{ "path": "kind", "op": "equals", "value": "story" }] } },
      { "id": "side", "span": { "sm": 12, "lg": 4 }, "fill": { "take": 2, "widgets": [{ "widget": "story-card" }] } },
      { "id": "advert", "pin": "offer" }
    ] },
    { "id": "more", "repeat": true, "slots": [{ "id": "row", "span": { "sm": 12, "md": 6, "lg": 4 } }] }
  ],
  "variants": [{ "id": "signed-in", "when": { "if": "user.signedIn" }, "overrides": { "advert": { "hidden": true } } }]
}`
const screens = lines('packages/core/src/layouts/screens.js')
const sections = lines('packages/core/src/layouts/sections.js')
const place = lines('packages/core/src/layouts/place.js')
const pick = lines('packages/core/src/layouts/pick.js')
const resolve = lines('packages/core/src/layouts/resolve.js')
const validate = lines('packages/core/src/layouts/validate.js', 18)
const layoutEntry = lines('packages/core/src/layout.js')
const coreExports = lines('packages/core/package.json', 7, 12)
const sharedModules = lines('packages/core/src/sharedModules.js', 2, 2)

const formatsLayouts = lines('packages/core/src/formats/layouts.js')
const admit = lines('packages/core/src/definitions/admit.js')

const inspectorPackage = lines('packages/modules/inspector/package.json')
const nodes = lines('packages/modules/inspector/src/model/nodes.js')
const inspectorIndex = lines('packages/modules/inspector/src/index.js')

const layoutTour = [
  {
    ticket: '#42',
    title: '&lt;Layout&gt;',
    text: 'What an app draws a page with: the layout <code>pickLayout</code> chose for its context, its variant resolved, its items placed at the screen its own width is, each slot a span of its columns holding each item’s <code>&lt;Widget&gt;</code>. A styled section draws a band behind its cells, in the theme’s colours, light and dark. Given a library, an item whose widget isn’t loaded yet is asked for, and drawn when it comes.',
    code: `import { Layout, pickLayout, useContextReader } from '@curlytail/core/layout'
const layout = pickLayout(layouts, useContextReader(kit, context))
<Layout :layout="layout" :items="feed" :library="library" :context="context" />`,
  },
  {
    ticket: '#51',
    title: 'Update to the kit, and names for the builds out there',
    text: '<code>updateToKit</code> brings a library’s drafts up to the kit, and with <code>dropUnknown</code> takes out every prop the kit no longer has, wherever it’s set, bound or overridden, each change said by <code>describeChange</code>. <code>namesForBuilds</code> writes a renamed prop under its old name too, while a build of the app still reads only that.',
    code: `const { drafts, changes } = updateToKit(kit, library.drafts, { dropUnknown: true })
changes.map(describeChange)   // ["Story card: …", …]; nothing to change, and drafts === library.drafts`,
  },
]

const inspectorTour = [
  {
    ticket: '#100',
    title: 'The model',
    text: 'Every edit is a function over a definition: add, move, duplicate, wrap and delete nodes, set a field fixed or bound. While a variant is pinned, an edit goes to its overrides, and a move between parents is refused. A block added is bound to the data in scope that fits it.',
  },
  {
    ticket: '#101',
    title: 'Layers and Insert',
    text: 'The left panel’s two tabs: every node with its block’s icon and what it shows, dragged before, after or into another; and every block to add, the kit’s own in their groups, the library’s components, its other widgets. One rule, <code>dropItem</code>, says where a drop lands, in the list and on the canvas alike.',
  },
  {
    ticket: '#102, #103',
    title: 'Design, and styles',
    text: 'The right panel floats by what’s selected: its content fixed or bound, its action, when it shows, its slot. The style section is any property, the kit’s tokens offered first, its hover, pressed and focus looks, and its <code>styleWhen</code> rules as conditions with styles.',
  },
  {
    ticket: '#104',
    title: 'On the canvas',
    text: 'Select and Try in the bottom bar. In Select, a tap picks a node, framed, dragged with a line where it lands, a right-click menu, Delete, ⌘D, Escape. <code>visualEditing()</code> wires it all as an editor plugin, and the module’s <code>./studio</code> hands it to the studio.',
    code: `// packages/modules/inspector/src/studio.ts
export default defineModule({ name: 'inspector', plugin: ({ appOf, library }) => visualEditing({ fieldHints: … }) })`,
  },
]

const layoutsTour = [
  {
    ticket: '#105',
    title: 'The layout as data',
    text: 'The inspector’s pattern again: <code>addSlot</code>, <code>moveSlot</code>, <code>setRepeat</code>, <code>setSlotField</code>, <code>addFillWidget</code>, <code>setSectionStyle</code>… each a function over a layout answering a new one, aware of the variant being edited, and every result still passing <code>validateLayout</code>.',
  },
  {
    ticket: '#106',
    title: '&lt;LayoutEditor&gt;',
    text: 'The layout drawn with the library’s real widgets on its samples, over its columns. A slot picked opens its popover (its size, what fills it, hidden in this variant); its edges are dragged to resize, the slot dragged to reorder. The bars and docks are the widget editor’s: width, scheme, variant, who’s reading, Simple or Full, ⌘Z.',
  },
  {
    ticket: '#107',
    title: 'Its panels',
    text: 'Insert drops a widget, or one of its variants, onto a slot; Slots lists the sections and their slots, each section’s band; Used when says which pages it’s for, read from the app’s context; Full width, folded away to start; the variants and their rules; and the issues, each picking its slot.',
  },
  {
    ticket: '#108',
    title: 'The module',
    text: 'A library’s Layouts tab: cards in the order they’re tried, moved, deleted, marked when another always beats them. A new layout is admitted, saved and opened in the editor. The editor has places for other modules (<code>layouts-ask</code>, <code>layout-top</code>, <code>layout-trailing</code>), and <code>layouts</code> is a service, <code>LayoutCard</code> and <code>usedWhen</code>, for another module’s page.',
    code: `const layouts = host.service('layouts')   // undefined in a studio without the module
<component :is="layouts.LayoutCard" v-if="layouts" :layout="layout" />`,
  },
]

const libraryTour = [
  {
    ticket: '#89',
    title: 'New, Import and Export',
    text: 'New makes a widget or a component, blank or a copy, at the version written, under a free id from its name; a copy’s every node gets an id no widget in the library has, its variants’ overrides following. Import reads JSON through <code>admit</code> and shows what each would change, and its problems, before it’s added. Export is the widgets as JSON, copied or downloaded, the shape Import takes back. From the widget’s menu, ⌘K, and New on a library’s overview.',
  },
]

const files = [
  { path: 'packages/core/src/definitions/styles.ts', change: 'new' },
  { path: 'packages/core/src/definitions/states.ts', change: 'new' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'edit', note: 'its class and style' },
  { path: 'packages/core/src/render/renderer.ts', change: 'edit', note: 'the state source' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'its state' },
  { path: 'packages/core/src/theme/styles.css', change: 'edit', note: 'hover, focus, pressed' },
  { path: 'packages/core/src/definitions/slug.ts', change: 'new' },
  { path: 'packages/core/src/layouts/screens.ts', change: 'new' },
  { path: 'packages/core/src/layouts/sections.ts', change: 'new' },
  { path: 'packages/core/src/layouts/place.ts', change: 'new' },
  { path: 'packages/core/src/layouts/pick.ts', change: 'new' },
  { path: 'packages/core/src/layouts/resolve.ts', change: 'new' },
  { path: 'packages/core/src/layouts/validate.ts', change: 'new' },
  { path: 'packages/core/src/formats/layouts.ts', change: 'new' },
  { path: 'packages/core/src/formats/index.ts', change: 'edit', note: 'layout' },
  { path: 'packages/core/src/definitions/admit.ts', change: 'new' },
  { path: 'packages/core/src/layout.ts', change: 'new', note: '@curlytail/core/layout' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'layouts, admit, walk, freeId' },
  { path: 'packages/core/src/sharedModules.ts', change: 'edit', note: '@curlytail/core/layout' },
  { path: 'packages/core/src/shared.ts', change: 'edit', note: '@curlytail/core/layout' },
  { path: 'packages/core/package.json', change: 'edit', note: './layout' },
  { path: 'packages/modules/inspector/package.json', change: 'new', note: '@curlytail/inspector' },
  { path: 'packages/modules/inspector/src/index.ts', change: 'new' },
  { path: 'packages/modules/inspector/src/model/nodes.ts', change: 'new' },
]

const tasks = [
  {
    id: 'layouts-looks',
    text: 'Draw a node’s <code>style</code> and its <code>styleWhen</code>, hand its <code>hover</code>, <code>pressed</code> and <code>focus</code> to CSS, and give each widget drawn its own <code>state</code>.',
    hint: 'Two widgets of one definition must keep two states: where is a thing made once for each widget drawn?',
  },
  {
    id: 'layouts-place',
    text: 'Write <code>placeItems</code>: sections top to bottom, a slot’s pin, where, widgets and take, a repeating section, and a full-width item splitting its slot.',
    hint: 'Keep one list of what’s left, and take from it. Every rule after that is a filter.',
  },
  {
    id: 'layouts-pick',
    text: 'Add <code>SCREENS</code> and <code>atBreakpoint</code>, <code>pickLayout</code>, <code>resolveLayout</code> and <code>validateLayout</code>, and the <code>./layout</code> entry.',
  },
  {
    id: 'layouts-admit',
    text: 'Write <code>admit</code> and <code>admitLayout</code>: no version read as the first, brought up to the version written, checked unless <code>check: false</code>.',
  },
  {
    id: 'layouts-inspector',
    text: 'Start <code>@curlytail/inspector</code> with its model: <code>duplicateNode</code> and <code>removeNode</code>. Run <code>npm run check 17</code>.',
    hint: 'Your repo’s inspector has its whole model in <code>src/model/</code>: read <code>nodes.ts</code> once you’ve written yours.',
  },
]

const compareCore = [
  {
    path: 'definitions/states.js',
    adds: ['The same classes and custom properties. Your repo keeps <code>nodeStyle</code> and the check that a value loads nothing in a file of their own, <code>styles.ts</code>.'],
  },
  {
    path: 'layouts/place.js',
    adds: [
      'A <code>readItem</code>: a variant’s rule may read an item through the kit’s sources (<code>story.isBreaking</code>), so a slot that takes only the items a variant suits reads each as its widget would. <code>fill.widgets</code> entries may say <code>only</code>.',
    ],
  },
  {
    path: 'layouts/validate.js',
    adds: ['Every field checked: columns, widths, a section’s band and repeat, fill’s where and take, rows, a layout’s match and each variant’s overrides and order. Yours checks the problems the finish line names.'],
  },
  {
    path: 'definitions/admit.js',
    adds: ['A widget checked against the kit with the library’s components, given <code>library</code>.'],
  },
]

const compareInspector = [
  {
    path: 'model/nodes.js',
    adds: ['<code>newNode</code>, <code>placeFor</code>, <code>addBeside</code>, <code>wrapInStack</code> and <code>setSlot</code>, and a move that keeps or drops a node’s slot as its new parent takes it.'],
  },
]

const questions = [
  {
    q: 'Why do hover and pressed go through CSS custom properties instead of reactive state?',
    a: 'The browser already knows when the pointer is over an element or pressing it. Watching it in JavaScript would redraw the node on every move, and miss what CSS gets for free: <code>:focus-visible</code>, <code>@media (hover: hover)</code>, transitions. The node says what changes; CSS says when.',
  },
  {
    q: 'Why is a widget’s <code>state</code> per rendered widget, not per definition?',
    a: 'One definition draws every item of its kind. Opening one card’s details must not open every card’s, so the state lives with the renderer, made once for each widget drawn, starting from what the definition says.',
  },
  {
    q: 'Why does each item go in exactly one place?',
    a: 'A feed is a list of things to show, each once: a story twice on a page reads as a bug. Each slot takes from what’s left, so the order of the slots is the order of the page’s priorities, and a pinned item is never found again further down.',
  },
  {
    q: 'Why read an item through the kit’s sources before drawing it?',
    a: 'Which variant suits an item is a rule written on what the widget reads (<code>story.isBreaking</code>), not on the raw data. To take only the items a variant suits, a slot reads each as its widget would.',
  },
  {
    q: 'Why do a layout’s rules read the app’s context and not an item?',
    a: 'A layout is a page, chosen before any item is placed: the section, who’s reading, the device. An item’s data chooses its widget, inside a slot. Each rule reads what exists when it’s asked.',
  },
  {
    q: 'Why first match wins for layouts, as for widgets?',
    a: 'It’s one rule to learn, and its order is visible: the Layouts tab lists them in the order they’re tried, and one with no match, last, catches every page. A layout an earlier one always beats is marked as never used.',
  },
  {
    q: 'Why measure the layout’s own width rather than the window’s?',
    a: 'A layout is drawn wherever the app puts it: the whole window, a column beside a menu, a frame in the layout editor. Its columns are its own, so its screen is too.',
  },
  {
    q: 'Why draw a section’s band behind its cells rather than style the cells?',
    a: 'A band runs the whole row, through the gaps between cells and across a full-width split; styled cells would leave stripes. The cells stay just widgets, drawn as they would be anywhere.',
  },
  {
    q: 'Why read a missing version as the first, and not the latest?',
    a: 'Only JSON written before versions existed says none, and that’s the first. Read as the latest, it would skip every step that brings an old widget up, and be misread.',
  },
  {
    q: 'Why does <code>updateToKit</code> answer the same list when nothing changed?',
    a: 'So the caller can tell by <code>===</code>: no save, no “changed” mark, no new revision. A copy that equals the original would look like an edit.',
  },
  {
    q: 'Why does imported JSON go through <code>admit</code>?',
    a: 'It comes from anywhere: an older studio, a file, a hand. <code>admit</code> is the one door: brought up to the version written, checked against the kit, and its problems shown before it’s added, never found later in the editor.',
  },
  {
    q: 'Why does a copy need new node ids?',
    a: 'A node’s id names it beyond its widget: a tap’s track event and the guard say it, and the studio selects by it. A copy with the original’s ids would answer for the original. Its variants’ overrides follow the new ids, so the copy draws as the original did.',
  },
  {
    q: 'Why is the inspector’s model plain TypeScript with no Vue?',
    a: 'The Layers panel, the canvas, ⌘D and the palette all make the same edits, so they call the same functions. Without Vue, each is tested with a definition in and a definition out, and undo is the definition before.',
  },
  {
    q: 'Why refuse a move between parents while a variant is pinned?',
    a: 'A variant overrides a node’s props, bindings, whether it’s hidden and its children’s order, never the tree. A move is a change to the tree, so it would change every variant, while the author thinks they’re editing one.',
  },
  {
    q: 'Why is visual editing a module, leaving the studio a JSON editor without it?',
    a: 'A team that writes widgets by hand can leave it out, and the studio still edits, checks and publishes them. And it proves the plugin API: if the inspector can be added from outside, so can anything else.',
  },
  {
    q: 'Why do Select and Try exist as two modes?',
    a: 'A tap can’t both pick a node and run its action. In Select it picks; in Try it runs, past the kit’s guard, logged, so you can see what a reader would do.',
  },
  {
    q: 'Why must each layout edit still pass <code>validateLayout</code> when its input did?',
    a: 'Then a problem in a layout is always the author’s choice, never the editor’s mistake. It’s the model’s promise, and its tests hold it to it.',
  },
  {
    q: 'Why draw real widgets on samples in the layout editor, rather than boxes?',
    a: 'A slot’s size is judged by what it draws: a card at four columns may draw its narrow variant, a headline may wrap. Boxes would look fine and lie.',
  },
  {
    q: 'Why does the layouts module not publish?',
    a: 'Publishing is the releases module’s: a library’s widgets and layouts go out together as one release, so an app never sees a layout naming a widget that isn’t out yet. The layouts module keeps drafts.',
  },
  {
    q: 'Why is <code>layouts</code> a service another module can draw with?',
    a: 'A releases page shows a library’s layouts as the Layouts tab does. Through the service it draws <code>LayoutCard</code> without importing the layouts module, and draws nothing in a studio without it.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Chapter 16’s studio is an app of modules, but what it edits is still JSON typed by hand, and a widget is a card
      alone: no hover, nothing it remembers, and nothing to say where on a page each card goes. A feed of stories is a
      list; an app’s front page is a lead, a column beside it, a row of the rest.
    </p>
  </Callout>

  <p>
    This chapter is milestone 5: the inspector and layouts. Core learns a node’s <strong>looks</strong> (its styles when
    a condition holds, its hover and pressed) and a widget’s own <strong>state</strong>. It learns
    <strong>layouts</strong>: which items go where on a page, which layout a page gets, and <code>&lt;Layout&gt;</code>
    to draw it. JSON from outside comes in one way, through <strong><code>admit</code></strong>. And two modules arrive:
    the <strong>inspector</strong>, editing a widget by pointing at it, and <strong>layouts</strong>, editing a page.
    Your repo has all of it. Here you’ll build the heart of each: the looks, placing items, picking a layout, admit, and
    the first of the inspector’s model.
  </p>

  <C17Placing />

  <h2>Build it</h2>

  <Step :n="1" title="Where it all goes">
    <p>
      Most of this milestone is core’s, so an app can draw it. The editing is the modules’: a studio without them still
      edits JSON.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="A node’s look">
    <p>A node gets three new kinds of look: what it always is, what it is while a test on the data holds, and how it answers a pointer.</p>
    <CodeBlock :code="looks" lang="json" file="a node" :numbers="false" />
    <p>
      <code>style</code> and <code>styleWhen</code> merge into one inline style, the rules in order, a later one over an
      earlier. A value that would load something (<code>url(…)</code>) is never drawn: a widget is data from a studio,
      and must never fetch for a reader.
    </p>
    <CodeBlock :code="styles" file="packages/core/src/definitions/styles.ts" />
    <p>A state is drawn by CSS. The node only says what changes, as a class and a custom property:</p>
    <CodeBlock :code="states" file="packages/core/src/definitions/states.ts" />
    <CodeBlock :code="stateCss" lang="css" file="packages/core/src/theme/styles.css" :numbers="false" />
    <p>The node’s element gets both, and nothing at all when there’s nothing:</p>
    <CodeBlock :code="nodeLook" file="packages/core/src/render/WidgetNode.vue" :numbers="false" />
    <CodeBlock :code="nodeTemplate" lang="vue" file="packages/core/src/render/WidgetNode.vue" :numbers="false" />
    <Callout kind="why" title="Why CSS, not reactive state">
      <p>
        The browser already knows what’s hovered, pressed and focused. Tracking it in JavaScript would redraw the node on
        every pointer move, and lose <code>:focus-visible</code>, <code>(hover: hover)</code> and transitions. Only
        colour, depth and movement may change, so nothing around a node jumps.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="A widget’s own state">
    <p>A widget can remember something: a section open, a tab picked. It reads it as <code>state.open</code>, and flips it with an action:</p>
    <CodeBlock :code="widgetState" lang="json" file="a widget" :numbers="false" />
    <p><code>state</code> is a source the renderer answers itself, before the kit’s:</p>
    <CodeBlock :code="rendererState" file="packages/core/src/render/renderer.ts" :numbers="false" />
    <CodeBlock :code="widgetGivesState" file="packages/core/src/render/Widget.vue" :numbers="false" :added="[7]" />
    <Callout kind="why" title="Why per widget drawn">
      <p>
        One definition draws every story. The renderer is made once for each widget drawn, so its state is too: open one
        card, and only that card opens.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="A layout, and placing items">
    <p>
      A layout is JSON, as a widget is. Sections go top to bottom, each with slots; a slot spans columns at each screen,
      and <em>fills</em> with items.
    </p>
    <CodeBlock :code="layoutShape" lang="js" file="a layout" :numbers="false" />
    <p>Three screens, and a value read at one from the nearest smaller one given, so <code>{ sm: 12, lg: 4 }</code> is 12 on a tablet:</p>
    <CodeBlock :code="screens" file="packages/core/src/layouts/screens.ts" />
    <CodeBlock :code="sections" file="packages/core/src/layouts/sections.ts" />
    <p>
      Then the heart of it. One list of what’s left; each slot takes from it, and what it took is gone for every slot
      after. Every rule is a filter on that list.
    </p>
    <CodeBlock :code="place" file="packages/core/src/layouts/place.ts" />
    <ul>
      <li><code>pin</code> takes one item by id, wherever it is in the feed.</li>
      <li><code>fill.where</code> tests an item’s data, as a widget’s <code>match</code> does; <code>fill.widgets</code> takes only the items those widgets draw.</li>
      <li>A full-width item doesn’t count against <code>take</code>, and splits its slot into parts around it.</li>
      <li>A repeating section goes round until a pass places nothing, or its count is up.</li>
    </ul>
    <p>It’s plain JavaScript, no Vue: the live part above runs it, and so will the layout editor.</p>
  </Step>

  <Step :n="5" title="Which layout, and which variant">
    <p>
      An app has several layouts: the front page, a section’s, a search page’s. Each has a <code>match</code> on the
      app’s context, and the first that holds is the one:
    </p>
    <CodeBlock :code="pick" file="packages/core/src/layouts/pick.ts" />
    <p>A layout has variants too, as a widget does: a slot’s fields overridden, hidden, reordered, for a reader who’s signed in, say.</p>
    <CodeBlock :code="resolve" file="packages/core/src/layouts/resolve.ts" />
    <p>And it’s checked as a widget is: every problem returned at its slot, nothing thrown.</p>
    <CodeBlock :code="validate" file="packages/core/src/layouts/validate.ts" :numbers="false" />
    <p>What an app draws a page with is an entry of its own, so an app without layouts never loads them:</p>
    <CodeBlock :code="layoutEntry" file="packages/core/src/layout.ts" />
    <CodeBlock :code="coreExports" lang="json" file="packages/core/package.json" :numbers="false" :added="[3]" />
    <p>
      Like core’s other entries, it’s one a page shares with a kit built without it (chapter 13): add it to
      <code>SHARED_MODULES</code>, and to what <code>shareModules</code> loads.
    </p>
    <CodeBlock :code="sharedModules" file="packages/core/src/sharedModules.ts" :numbers="false" />
    <div class="c17-tour">
      <article v-for="item in layoutTour" :key="item.ticket" class="c17-tour-item">
        <h4 class="c17-tour-title"><span class="c17-tour-ticket">{{ item.ticket }}</span> <span v-html="item.title" /></h4>
        <p class="c17-tour-text" v-html="item.text" />
        <CodeBlock v-if="item.code" :code="item.code" lang="js" :file="item.ticket" :numbers="false" />
      </article>
    </div>
  </Step>

  <Step :n="6" title="JSON brought in">
    <p>
      A widget pasted into Import, a layout from an older studio, a kit’s template: what comes from outside comes in one
      way. A layout has a format, as a widget has:
    </p>
    <CodeBlock :code="formatsLayouts" file="packages/core/src/formats/layouts.ts" />
    <CodeBlock :code="admit" file="packages/core/src/definitions/admit.ts" />
    <Callout kind="why" title="Why the first version">
      <p>
        Only JSON written before versions existed says none, and that’s the first. Read as the latest, it would skip
        every step since, and be misread without a word.
      </p>
    </Callout>
  </Step>

  <Step :n="7" title="The inspector’s model">
    <p>
      The inspector edits a widget by pointing at it. Under its panels and its canvas is a model: every edit a function
      that takes a definition and answers a new one. It starts as a package of its own, a module:
    </p>
    <CodeBlock :code="inspectorPackage" lang="json" file="packages/modules/inspector/package.json" />
    <CodeBlock :code="nodes" file="packages/modules/inspector/src/model/nodes.ts" />
    <CodeBlock :code="inspectorIndex" file="packages/modules/inspector/src/index.ts" />
    <Callout kind="tip">
      <p>
        The same definition back when there’s nothing to do (<code>removeNode(card, 'root')</code>) is how a caller
        knows: no undo step, nothing marked changed.
      </p>
    </Callout>
  </Step>

  <Step :n="8" title="What else your repo has">
    <h3>The inspector</h3>
    <div class="c17-tour">
      <article v-for="item in inspectorTour" :key="item.ticket" class="c17-tour-item">
        <h4 class="c17-tour-title"><span class="c17-tour-ticket">{{ item.ticket }}</span> <span v-html="item.title" /></h4>
        <p class="c17-tour-text" v-html="item.text" />
        <CodeBlock v-if="item.code" :code="item.code" lang="js" :file="item.ticket" :numbers="false" />
      </article>
    </div>
    <h3>The layouts module</h3>
    <div class="c17-tour">
      <article v-for="item in layoutsTour" :key="item.ticket" class="c17-tour-item">
        <h4 class="c17-tour-title"><span class="c17-tour-ticket">{{ item.ticket }}</span> <span v-html="item.title" /></h4>
        <p class="c17-tour-text" v-html="item.text" />
        <CodeBlock v-if="item.code" :code="item.code" lang="vue" :file="item.ticket" :numbers="false" />
      </article>
    </div>
    <h3>The library, in and out</h3>
    <div class="c17-tour">
      <article v-for="item in libraryTour" :key="item.ticket" class="c17-tour-item">
        <h4 class="c17-tour-title"><span class="c17-tour-ticket">{{ item.ticket }}</span> <span v-html="item.title" /></h4>
        <p class="c17-tour-text" v-html="item.text" />
      </article>
    </div>
    <Callout kind="why" title="Where your repo goes past the prototype">
      <ul>
        <li>A style written in a widget never loads anything: <code>url(…)</code>, <code>image-set(…)</code> and <code>expression(…)</code> are dropped.</li>
        <li>A section’s band takes a <code>light-dark()</code> pair, picked with pegboard’s <code>LightDarkField</code>, so it follows the reader’s scheme.</li>
      </ul>
    </Callout>
    <p>
      That’s milestone 5. Two modules, each a package with its model in plain TypeScript and its panels drawn with
      pegboard, listed in <code>apps/studio</code> as the notes module was. What core learns next, to be complete, is
      <a href="#/chapter/core">chapter 18</a>.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="17" />
  <SolutionPeek
    :milestone="17"
    :files="[
      'packages/core/src/definitions/states.ts',
      'packages/core/src/render/WidgetNode.vue',
      'packages/core/src/render/renderer.ts',
      'packages/core/src/layouts/place.ts',
      'packages/core/src/layouts/resolve.ts',
      'packages/core/src/layouts/validate.ts',
      'packages/core/src/definitions/admit.ts',
      'packages/modules/inspector/src/model/nodes.ts',
    ]"
  />
  <CompareReal :files="compareCore" root="packages/core/src" />
  <CompareReal :files="compareInspector" root="packages/modules/inspector/src" />
  <CheckYourself :questions="questions" />
</template>

<style scoped>
.c17-tour {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.c17-tour-item {
  min-width: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c17-tour-title {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
}
.c17-tour-ticket {
  margin-right: 0.35rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 700;
}
.c17-tour-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}
.c17-tour-item :deep(pre) {
  margin-bottom: 0;
}
</style>
