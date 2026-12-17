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
import C18Groups from './parts/C18Groups.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 18's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(18, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/packages/core/
  src/definitions/variants.ts         groups, the scheme rule, an override's look
  src/render/nesting.ts               what a <Widget> hands the Widget blocks inside it
  src/blocks/builtin/Widget.vue       the Widget block, and NestedWidget
  src/render/failures.ts              what Vue says stopped drawing
  src/formats/featureList.ts          every feature, only ever appended
  src/formats/features.ts             which a value uses, which a reader doesn't know
  src/blocks/builtin/                 Grid, Carousel, Time, Avatar, Badge, Rating, Progress…
  src/extensions/                     @curlytail/core/extensions: blocks a library brings
  src/element/                        @curlytail/core/element: <curlytail-widget>, <curlytail-layout>
  src/blocks/video, embeds, forms     ./video, ./embeds, ./forms: optional entries
  src/starter/                        ./starter: components any kit can start from
  src/definitions.ts                  ./definitions: widgets read with nothing of Vue`

const grouped = `"variants": [
  { "id": "compact",  "group": "size", "when": { "size": ["narrow"] },          "overrides": { … } },
  { "id": "breaking", "group": "look", "when": { "if": "story.isBreaking" },    "overrides": { … } },
  { "id": "featured", "group": "look", "when": { "if": "story.isFeatured" },    "overrides": { … } },
  { "id": "night",                     "when": { "scheme": "dark" },            "overrides": { … } }
]`
const variantIds = lines('packages/core/src/definitions/variants.js', 30, 31)
const matchVariant = lines('packages/core/src/definitions/variants.js', 101, 128)
const applyVariant = lines('packages/core/src/definitions/variants.js', 70, 99)
const widgetActive = lines('packages/core/src/render/Widget.vue', 71, 84)
const groupChecks = lines('packages/core/src/definitions/validate/variants.js', 13, 24)

const styleOverride = `"overrides": {
  "title": {
    "style": { "color": "white", "background": null },
    "hover": { "color": "gold" },
    "styleWhen": null
  }
}`
const applyOverride = lines('packages/core/src/definitions/variants.js', 51, 68)

const nestedJson = `{
  "id": "article",
  "root": { "id": "article", "type": "Stack", "children": [
    { "id": "title", "type": "Text", "bind": { "text": "story.title" } },
    { "id": "author", "type": "Widget", "props": { "widget": "byline" }, "bind": { "data": "story.author" } }
  ] }
}`
const nesting = lines('packages/core/src/render/nesting.js')
const widgetBlock = lines('packages/core/src/blocks/builtin/Widget.vue')
const widgetFinds = lines('packages/core/src/render/Widget.vue', 52, 58)
const widgetProvides = lines('packages/core/src/render/Widget.vue', 96, 121)
const nodeIds = lines('packages/core/src/render/WidgetNode.vue', 49, 50)
const nestedWidgetUse = `import { NestedWidget } from '@curlytail/core'

// A kit's own block: a shelf of items, each drawn by the library's byline widget.
const Shelf = defineComponent({
  props: { items: Array },
  setup: (props) => () => h('ul', props.items.map((item) => h('li', [h(NestedWidget, { widget: 'byline', data: item })]))),
})`

const featureList = lines('packages/core/src/formats/featureList.js')
const features = lines('packages/core/src/formats/features.js')
const formatsIndex = lines('packages/core/src/formats/index.js', 5, 13)
const layoutRefuses = lines('packages/core/src/layouts/validate.js', 27, 29)

const failures = lines('packages/core/src/render/failures.js')
const report = lines('packages/core/src/render/renderer.js', 75, 82)
const nodeFails = lines('packages/core/src/render/WidgetNode.vue', 29, 47)
const nodeShown = `<component :is="spec.component" v-if="shown" v-bind="{ ...values, ...ids }" …>`

const tour = [
  {
    ticket: '#32',
    title: 'The rest of the built-ins',
    text: 'A Grid in fixed columns or as many as fit a width, a Carousel a slide at a time with its arrows over the row or in a bar with its dots, Time in the reader’s locale, Avatar, Badge, Rating and Progress held to their range: each reads only tokens. A Repeat inside a Grid or a Carousel draws its items as their cells or slides. The date’s formatting (<code>formatTime.ts</code>) and what draws around a carousel (<code>carousel.ts</code>) are plain TypeScript beside their blocks, tested without mounting anything.',
  },
  {
    ticket: '#158',
    title: 'Context sources',
    text: '<code>defineContextSource</code> makes the app’s context a source of its own (<code>app</code> unless it says), set up from the context alone, so a page with no item reads it. It’s <em>open</em>: a path its fields don’t declare still reads, with a warning. A layout’s rules read only context sources, and <code>validateLayout</code> says so of one that reads another.',
    code: `const kit = createKit({ sources: [story, defineContextSource({ fields: { section: { type: 'string' } } })] })
// a layout's match: { "path": "app.section", "op": "equals", "value": "sport" }`,
  },
  {
    ticket: '#46, #48',
    title: 'Kit extensions',
    text: 'Blocks a library brings, built apart from the app: a folder with an <code>extension.json</code> naming its module and stylesheets. <code>@curlytail/core/extensions</code> finds, checks, zips and unzips one with nothing of Vue, counted against its limits before anything’s unpacked. <code>withExtensions</code> loads each, its stylesheets first and the page’s Vue and Curlytail shared with it, and adds its blocks to the kit; one that fails is in <code>failed</code> with why, and the rest still join. The library loader waits for them before any widget is checked or drawn.',
    code: `const { kit: extended, added, failed } = await withExtensions(kit, library.extensions)`,
  },
  {
    ticket: '#53, #159',
    title: 'The loader’s cache, and nested widgets through it',
    text: 'Given a <code>cache</code> (<code>localStorage</code>, say), a page opened again draws from the last visit’s index at once and takes the server’s as it answers; a cache that throws is as good as none, and an index from a newer Curlytail leaves the kept one drawing, <code>error</code> saying why. <code>refresh()</code> loads the widgets drawn now from a new index before it takes over. The loader’s <code>kit</code> carries <code>load</code> and <code>loadFor</code>, so a Widget block’s widget is loaded the first time it’s drawn, never one drawn around it.',
    code: `const library = createLibraryLoader(kit, '/published/news/live.json', { cache: localStorage })
<Widget :kit="library.kit" :definitions="library.definitions" :data="story" />`,
  },
  {
    ticket: '#52',
    title: 'For editors',
    text: 'Besides a failing block stopping only itself: an editor’s <code>placeholder</code> slot stands in for each node that drew nothing (naming the field that was empty) or failed (with the error), so it can still be seen and picked. Validation warns of an image with no alt text and a control with nothing to read out, and of a retired block (<code>retired: true</code>, or the type that replaces it) where it’s used; <code>retiredUses</code> lists them, and Insert never offers one.',
  },
  {
    ticket: '#44',
    title: 'Optional entries',
    text: 'Never in the main entry, so an app that draws none of them never loads them: <code>./video</code>, its player loaded the first time a video draws; <code>./embeds</code>, an iframe at the height its page asks and inline HTML cleaned, its scripts run only when the widget asks and the kit allows; <code>./forms</code>, a search box; and <code>./starter</code>, components of Curlytail’s own blocks any kit can start from, reading no app’s sources.',
  },
  {
    ticket: '#45',
    title: 'The custom elements',
    text: '<code>&lt;curlytail-widget&gt;</code> and <code>&lt;curlytail-layout&gt;</code> draw from a published library on a page built with any tools or none: Vue inside an open shadow root, the stylesheet linked in it and the page’s inherited styles reset, <code>::part</code> for the page’s say. One loader per library is shared by every element, and actions and the track reach the page as events.',
    code: `defineWidgetElement({ kit, indexFor: ({ library, channel }) => \`https://studio.example.com/published/\${library}/\${channel}.json\`, stylesheet: '/widgets.css' })
<curlytail-widget library="news" widget="pull-quote"></curlytail-widget>`,
  },
  {
    ticket: '#54',
    title: 'Core’s entries, and their budgets',
    text: '<code>./definitions</code> reads widgets with nothing of Vue, for a server or a script; <code>./style.css</code> is every token’s default and every block’s CSS in one file. Every public function’s types are in <code>src/types</code>. A test pins the main entry’s names, so adding one fails until it’s meant, and <code>buildtools/checks/size.ts</code> gives each entry a reader loads a budget a little over what it weighs, gzipped: the main entry’s 23 kB.',
  },
]

const files = [
  { path: 'packages/core/src/definitions/variants.ts', change: 'edit', note: 'groups, scheme, styles' },
  { path: 'packages/core/src/definitions/validate/variants.ts', change: 'edit', note: 'a group, a space, a scheme' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'pinned groups, the scheme, nesting' },
  { path: 'packages/core/src/render/nesting.ts', change: 'new' },
  { path: 'packages/core/src/blocks/builtin/Widget.vue', change: 'new' },
  { path: 'packages/core/src/blocks/builtin/index.ts', change: 'edit', note: 'Widget' },
  { path: 'packages/core/src/index.ts', change: 'edit', note: 'NestedWidget' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'edit', note: 'nested ids, failures' },
  { path: 'packages/core/src/render/renderer.ts', change: 'edit', note: 'nested, report' },
  { path: 'packages/core/src/render/failures.ts', change: 'new' },
  { path: 'packages/core/src/formats/featureList.ts', change: 'new' },
  { path: 'packages/core/src/formats/features.ts', change: 'new' },
  { path: 'packages/core/src/formats/index.ts', change: 'edit', note: 'FORMATS.features' },
  { path: 'packages/core/src/layouts/validate.ts', change: 'edit', note: 'a feature it doesn’t know' },
  { path: 'packages/core/src/definitions/validate.ts', change: 'edit', note: 'a feature it doesn’t know' },
  { path: 'packages/core/src/library/library.ts', change: 'edit', note: 'withRequires' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'withRequires' },
]

const tasks = [
  {
    id: 'core-groups',
    text: 'Give variants a <code>group</code>: the first that holds in each, the groups together, <code>applyVariant</code> taking ids separated by spaces, and <code>&lt;Widget&gt;</code> pinning them so. Add the <code>scheme</code> rule, and the checks for a group, an id and a scheme.',
    hint: 'Before groups every variant was in one group. Keep a map of group to the first that held, and the old behaviour is the map with one key.',
  },
  {
    id: 'core-styles',
    text: 'Let an override change a node’s <code>style</code>, <code>hover</code>, <code>pressed</code>, <code>focus</code> and <code>styleWhen</code>, a <code>null</code> taking one away.',
  },
  {
    id: 'core-nesting',
    text: 'Write the Widget block and <code>nesting.ts</code>: the widget it names or its data matches, never one drawn around it, no deeper than <code>MAX_DEPTH</code>, its nodes marked <code>data-nested-node-id</code>; export it as <code>NestedWidget</code>.',
    hint: 'The block needs to draw a <code>&lt;Widget&gt;</code>, which draws the block. Who already has the <code>&lt;Widget&gt;</code> component in hand, without importing it?',
  },
  {
    id: 'core-features',
    text: 'Write <code>FEATURES</code>, <code>unknownFeatures</code> and <code>withRequires</code>; refuse a layout or a widget needing one this Curlytail doesn’t know, and put <code>features</code> in <code>FORMATS</code>.',
  },
  {
    id: 'core-failures',
    text: 'Make a block that throws as it’s set up or drawn stop only itself, and an error anywhere else stop nothing, each told to the kit’s track. Run <code>npm run check 18</code>.',
    hint: 'Vue hands <code>onErrorCaptured</code> the component that threw and where. Which component is nearest to a block that threw?',
  },
]

const compareDefinitions = [
  {
    path: 'definitions/variants.js',
    adds: ['The same groups and overrides. Your repo keeps the rules (<code>ruleMatches</code>, <code>matchVariant</code>) in a file of their own, <code>variantRules.ts</code>, beside <code>sizes.ts</code>, so the editor reads sizes without the rest.'],
  },
  {
    path: 'formats/features.js',
    adds: ['The same. A build’s manifest says the features it knows, and <code>buildIssues</code> never sends a widget or a layout one it doesn’t: a release reaches only the apps that can draw it.'],
  },
]

const compareRender = [
  {
    path: 'render/nesting.js',
    adds: ['The same hand-down. Its <code>&lt;Widget&gt;</code> checks the depth and the ancestors itself, where yours asks <code>drawsHere</code>, beside the nesting it reads; and it tracks a view of the outermost widget only, a nested one being part of it.'],
  },
  {
    path: 'blocks/builtin/Widget.vue',
    adds: ['A library’s components (chapter 16) are never drawn as widgets of their own: they’re blocks a widget uses. Your repo’s block also asks the library loader for a widget it names that isn’t loaded yet (<code>library.load</code>), and draws it when it comes.'],
  },
  {
    path: 'render/WidgetNode.vue',
    adds: ['An editor’s placeholder (<code>&lt;Widget placeholders&gt;</code>) beside a block that drew nothing, an Image with no image or a Text whose field is empty, so it can be seen and picked; it goes the moment the block draws. It catches no failure: the prototype’s <code>&lt;Widget&gt;</code> does, for the whole widget.'],
  },
]

const questions = [
  {
    q: 'Why combine groups in order rather than letting any matching variant apply?',
    a: 'A widget’s looks are separate questions (how wide is it? what kind of story? which scheme?), each with one answer, and any number of matches in one group would fight over the same nodes. One from each group, applied in the definition’s order, makes the result predictable: when two groups touch the same node, the later one wins, and the order is written down where an author can see and change it.',
  },
  {
    q: 'Why is the scheme a rule on a variant, not a second definition?',
    a: 'Dark is the same widget, mostly: the same tree, bindings and actions, with a colour or two changed. A second definition would be a copy to keep in step forever. A variant says only what differs, follows the scheme as it changes, and combines with every other group.',
  },
  {
    q: 'Why does <code>nesting.ts</code> hand the component down instead of importing it?',
    a: '<code>&lt;Widget&gt;</code> imports <code>WidgetNode</code>, which draws the built-in blocks, one of which is the Widget block. If the block imported <code>&lt;Widget&gt;</code>, the modules would import each other in a circle. The outer <code>&lt;Widget&gt;</code> already has itself in hand (<code>getCurrentInstance().type</code>), so it provides it with the rest.',
  },
  {
    q: 'Why carry <code>data-nested-node-id</code> on nested nodes instead of <code>data-node-id</code>?',
    a: 'An editor selects by <code>data-node-id</code>, and those ids are the outer widget’s. The inner widget’s nodes belong to another definition: editing one here would edit the wrong widget, and its ids may even match the outer’s. Marked apart, a tap inside picks the Widget block, which is what this widget has.',
  },
  {
    q: 'When is a change a feature, and when a step?',
    a: 'A step changes what existing JSON means, so every older widget must be brought up as it’s read: a prop renamed, a shape moved. A feature adds a field old JSON never has: nothing to bring up, but a reader that doesn’t know it would ignore it and draw wrong without a word. So a step bumps the version, and a feature is said in <code>requires</code> only by what uses it.',
  },
  {
    q: 'Why may the feature list only ever grow?',
    a: 'A build says the features it knows by id, and what’s published is judged against them. Take one away and a newer Curlytail would refuse what it once drew; reorder or reuse an id and two Curlytails would mean different things by one name.',
  },
  {
    q: 'Why are the editors’ warnings (alt text, nothing to read out, a retired block) warnings and never errors?',
    a: 'The widget still draws, and draws as written: refusing to publish it would take away a working widget over something only a person can judge. An empty alt is right for decoration, and a retired block keeps working while its uses are moved. A warning says so where the author can act, and lets them decide.',
  },
  {
    q: 'Why read Vue’s <code>info</code> both as words and as a <code>#runtime-N</code> code?',
    a: 'In development Vue says where an error happened in words (<code>setup function</code>); built for production, it says a link ending in a code, to keep the bundle small. A reader’s app is built for production, so reading only the words would never catch a failure where it matters.',
  },
  {
    q: 'Why is formatting a date a plain <code>.ts</code> beside the SFC, not inside it?',
    a: 'It’s logic with no drawing: a date in, words out. On its own it’s tested with plain values, no component mounted, every format and time zone, and another block can use it.',
  },
  {
    q: 'Why is the carousel’s “what draws around it” logic pulled into a <code>.ts</code> file?',
    a: 'Arrows over the row or in a bar, dots or not, which slide it’s at: those are decisions, not drawing, with many cases. As a function they’re tested case by case; the component only reads the answer and draws it.',
  },
  {
    q: 'Why can’t a page’s rule read an item’s source?',
    a: 'A layout is picked before any item is placed, and a page’s rule is asked once for the page: there’s no item yet to set an item’s source up with. A rule reading one would always read nothing, and quietly never hold.',
  },
  {
    q: 'Why warn of an undeclared open path rather than refuse it?',
    a: 'The context is the app’s, and may hold more than the source’s fields say. The path may well read, so refusing would block a working rule; but a typo reads nothing too, so the author is told it isn’t declared.',
  },
  {
    q: 'Why keep the extensions’ finding, checking and zipping free of Vue?',
    a: 'A server checks an upload, and a script bundles one, with no page to draw on. Free of Vue, the same code runs there as in the studio, so what’s accepted is checked by the one set of rules.',
  },
  {
    q: 'Why limit an extension’s size and files?',
    a: 'It’s loaded into every reader’s page and kept on the server. A limit, counted from what the zip says before anything’s unpacked, keeps a mistake or a zip bomb from filling either.',
  },
  {
    q: 'Why report a failed extension and draw the rest, instead of failing the library?',
    a: 'One broken extension shouldn’t blank a whole app. The widgets that need its blocks are skipped with why, and everything else draws; the failure is said, so it gets fixed.',
  },
  {
    q: 'Why must the loader wait for extensions before drawing a library’s widgets?',
    a: 'A widget using an extension’s block is checked against the kit. Checked before the block joins, it would be skipped as naming a block the kit hasn’t got, though it’s fine.',
  },
  {
    q: 'Why keep drawing the old index rather than nothing when a newer one can’t be read?',
    a: 'The kept index still names widgets this app can draw. A newer Curlytail’s index is a reason to update the app, not to show a reader a blank page meanwhile; <code>error</code> says why for whoever is watching.',
  },
  {
    q: 'Why may a cache that throws never stop a page drawing?',
    a: 'A cache only makes a page faster. Storage can be full, refused in a private window, or blocked; a page that needed it would break for those readers, so a cache that throws is treated as none.',
  },
  {
    q: 'Why give the optional blocks each an entry of their own rather than adding them to <code>builtinBlocks</code>?',
    a: 'Every app loads the main entry. A video player, an HTML cleaner and a search box are heavy, and most apps draw none of them; in their own entries, only an app that imports one pays for it.',
  },
  {
    q: 'Why do the starter components read no app’s sources, taking everything as props?',
    a: 'They’re for any kit, and every kit’s sources are its own. Taking their values as props, a widget binds its data to them, so the same component draws a story, a product or an event.',
  },
  {
    q: 'Why a shadow root by default, and when would <code>light</code> be right?',
    a: 'A page built with any tools has its own CSS, which would leak into the widget and break its look. A shadow root keeps it out, leaving <code>::part</code> as the page’s deliberate say. <code>light</code> is right when the page should style it on purpose: a site whose own stylesheet is the widget’s look.',
  },
  {
    q: 'Why share the base element class between the two elements?',
    a: 'Both read attributes and properties, keep data set before they’re defined, mount Vue in a shadow root with the stylesheet, and share a loader. Written once, the two only differ in what they mount.',
  },
  {
    q: 'Why should the main entry’s budget make you uncomfortable when you raise it?',
    a: 'Every reader of every app downloads it, before anything draws. Raising it is easy and each step looks small; the budget exists to make you ask whether the new code belongs in an optional entry instead.',
  },
  {
    q: 'Why does <code>./definitions</code> exist apart from <code>./editing</code>?',
    a: 'A server, a build or a script reads and checks widgets with no page and no Vue. <code>./editing</code> is an editor’s, and draws; <code>./definitions</code> is what reading widgets needs, and nothing that would load Vue.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Chapter 17’s core draws a widget, a page of them, and its looks. But a widget has one look at a time: a narrow card
      can’t also be a breaking one, nor follow the reader into dark. A widget can’t draw another of the library’s, a
      block that throws takes its whole widget with it, and a layout using a field an older app doesn’t know is drawn
      wrong by it, without a word.
    </p>
  </Callout>

  <p>
    This chapter is milestone 6: core, complete. Variants come in <strong>groups</strong>, one from each, with a rule for
    the <strong>scheme</strong> and overrides of a node’s <strong>styles</strong>. A widget draws another inside it, the
    <strong>Widget block</strong>, never itself. What’s published says the <strong>features</strong> it uses, and a reader
    refuses one it doesn’t know. A block that <strong>fails</strong> stops only itself. Around them your repo has the rest
    of the built-in blocks, extensions, the loader’s cache, optional entries, custom elements, and core’s entries with
    their budgets. You’ll build the five in bold.
  </p>

  <C18Groups />

  <h2>Build it</h2>

  <Step :n="1" title="Where it all goes">
    <p>All of it is core’s. What you build sits beside what chapter 17 made; the rest is new folders and entries.</p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="Variants in groups">
    <p>
      Until now the first variant that holds is the one drawn. But a card’s width and its story are separate questions:
      it can be narrow <em>and</em> breaking. A variant names its <code>group</code>, and each group answers once:
    </p>
    <CodeBlock :code="grouped" lang="json" file="a widget" :numbers="false" />
    <p>
      Narrow and breaking, that’s <code>"compact breaking"</code>; featured too, still <code>breaking</code>, as it comes
      first in its group. Variants with no group are one group, so a widget written before groups draws as it did. What
      a widget draws in is now a list, written as ids separated by spaces:
    </p>
    <CodeBlock :code="variantIds" file="packages/core/src/definitions/variants.ts" :numbers="false" />
    <p>A rule may test the scheme now that every widget has one (chapter 9), and the groups are picked in one pass:</p>
    <CodeBlock :code="matchVariant" file="packages/core/src/definitions/variants.ts" :numbers="false" />
    <p>
      Applying them is applying one at a time, in the definition’s order, whatever order they’re named in: a later
      group’s override of a node goes over an earlier’s.
    </p>
    <CodeBlock :code="applyVariant" file="packages/core/src/definitions/variants.ts" :numbers="false" />
    <p>
      <code>&lt;Widget&gt;</code> pins them the same way, leaving out names the widget hasn’t got, so an app can pin one
      name across widgets that may lack it. And it hands the rules its scheme:
    </p>
    <CodeBlock :code="widgetActive" file="packages/core/src/render/Widget.vue" :numbers="false" :added="[1, 2, 10, 11, 12]" />
    <p>A space now means something in an id, so validation says so, and of a group or a scheme that isn’t one:</p>
    <CodeBlock :code="groupChecks" file="packages/core/src/definitions/validate/variants.ts" :numbers="false" :added="[4, 6, 12]" />
    <Callout kind="why" title="Why the scheme is a variant">
      <p>
        Dark is the same widget with a colour or two changed. A second definition would be a copy kept in step forever; a
        variant says only what differs, follows the scheme as it changes, and combines with the other groups.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="An override’s look">
    <p>Chapter 17 gave a node its looks; a variant can now change them, as it changes props:</p>
    <CodeBlock :code="styleOverride" lang="json" file="a variant" :numbers="false" />
    <p>
      <code>style</code>, <code>hover</code>, <code>pressed</code> and <code>focus</code> are records, merged entry by entry
      as <code>props</code> are, a <code>null</code> taking one away. <code>styleWhen</code> is a list, with nothing to
      merge by, so the variant’s replaces the node’s.
    </p>
    <CodeBlock :code="applyOverride" file="packages/core/src/definitions/variants.ts" :numbers="false" />
  </Step>

  <Step :n="4" title="A widget inside another">
    <p>
      An article draws its byline; a briefing draws the pull quote its data matches. The library already has those
      widgets, so a widget draws one with the <strong>Widget block</strong>:
    </p>
    <CodeBlock :code="nestedJson" lang="json" file="a widget" :numbers="false" />
    <p>
      The block must draw a <code>&lt;Widget&gt;</code>, which draws its nodes, which draw the blocks. Importing it would
      go round in a circle, so the outer <code>&lt;Widget&gt;</code> hands itself down, with what the inner one is drawn
      with, and what’s drawn around it so far:
    </p>
    <CodeBlock :code="nesting" file="packages/core/src/render/nesting.ts" />
    <CodeBlock :code="widgetProvides" file="packages/core/src/render/Widget.vue" :numbers="false" />
    <p>
      A widget inside itself would never end, and nor would a ring of them, <code>ping</code> drawing <code>pong</code>
      drawing <code>ping</code>. So <code>&lt;Widget&gt;</code> draws nothing it’s inside, and picks by data only from the
      rest:
    </p>
    <CodeBlock :code="widgetFinds" file="packages/core/src/render/Widget.vue" :numbers="false" :added="[4, 5, 6]" />
    <p>The block itself only finds the widget and draws the component it was handed:</p>
    <CodeBlock :code="widgetBlock" lang="vue" file="packages/core/src/blocks/builtin/Widget.vue" />
    <p>Its nodes are another widget’s, so they’re marked apart, and a tap in an editor picks the block:</p>
    <CodeBlock :code="nodeIds" file="packages/core/src/render/WidgetNode.vue" :numbers="false" />
    <p>
      Export the block from the main entry as <code>NestedWidget</code>: a kit’s own block can draw its items with the
      library’s widgets.
    </p>
    <CodeBlock :code="nestedWidgetUse" file="a kit" :numbers="false" />
  </Step>

  <Step :n="5" title="Format features">
    <p>
      A layout’s <code>widths</code> (chapter 17) is a field an app built before it would ignore: every video drawn in a
      slot, not on a row of its own. Wrong, and silent. It isn’t a <em>step</em> (chapter 11): old layouts don’t need
      bringing up, they just don’t have it. It’s a <strong>feature</strong>:
    </p>
    <CodeBlock :code="featureList" file="packages/core/src/formats/featureList.ts" />
    <CodeBlock :code="features" file="packages/core/src/formats/features.ts" />
    <p>What’s published says what it uses; a reader refuses what it doesn’t know, in a sentence, as it refuses a newer version:</p>
    <CodeBlock :code="layoutRefuses" file="packages/core/src/layouts/validate.ts" :numbers="false" :added="[2, 3]" />
    <CodeBlock :code="formatsIndex" file="packages/core/src/formats/index.ts" :numbers="false" :added="[8]" />
    <p>
      <code>validateDefinition</code> refuses the same way, and <code>createPublication</code> writes each widget
      through <code>withRequires</code>, ready for the first widget feature.
    </p>
    <Callout kind="why" title="Why only appended">
      <p>
        A build says the features it knows by id. Take one away and a newer Curlytail refuses what it once drew; reuse an
        id and two Curlytails mean different things by one name.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="A block that fails">
    <p>
      A kit’s poll block meets a story with no votes and throws. Uncaught, Vue hands the error up through every
      component around it to the app’s own handler (in development, it throws), and nobody can say which widget, or
      which node, it was. So each node catches its block’s error, the rest of the widget drawing on:
    </p>
    <CodeBlock :code="failures" file="packages/core/src/render/failures.ts" />
    <CodeBlock :code="nodeFails" file="packages/core/src/render/WidgetNode.vue" :numbers="false" />
    <CodeBlock :code="nodeShown" lang="vue" file="packages/core/src/render/WidgetNode.vue" :numbers="false" />
    <p>
      The node is kept with its failure, so the next definition (fixed in the studio, or the next item) tries again. An
      error in an action or a watcher stopped nothing, so it’s only said. Either way the renderer tells the app:
    </p>
    <CodeBlock :code="report" file="packages/core/src/render/renderer.ts" :numbers="false" />
    <Callout kind="tip">
      <p>Try it in the live part above: add the block that throws, and the card draws on without it.</p>
    </Callout>
  </Step>

  <Step :n="7" title="What else your repo has">
    <div class="c18-tour">
      <article v-for="item in tour" :key="item.ticket" class="c18-tour-item">
        <h4 class="c18-tour-title"><span class="c18-tour-ticket">{{ item.ticket }}</span> {{ item.title }}</h4>
        <p class="c18-tour-text" v-html="item.text" />
        <CodeBlock v-if="item.code" :code="item.code" lang="js" :file="item.ticket" :numbers="false" />
      </article>
    </div>
    <Callout kind="why" title="Where your repo goes past the prototype">
      <ul>
        <li>A block that throws stops only itself, where the prototype’s stops its whole widget.</li>
        <li>Every entry a reader loads has a budget of its own, the main one 23 kB where the prototype’s allows 32.</li>
        <li>What an app draws a page with is <code>./layout</code> (chapter 17), never in the main entry.</li>
      </ul>
    </Callout>
    <p>
      That’s milestone 6, and core is complete: every block, every format and every entry an app, a server or a page
      built with no tools at all needs. What’s published still goes out all at once and for good; releases, in
      <a href="#/chapter/releases">chapter 19</a>, change that.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="18" />
  <SolutionPeek
    :milestone="18"
    :files="[
      'packages/core/src/definitions/variants.ts',
      'packages/core/src/render/nesting.ts',
      'packages/core/src/blocks/builtin/Widget.vue',
      'packages/core/src/render/Widget.vue',
      'packages/core/src/render/WidgetNode.vue',
      'packages/core/src/formats/features.ts',
    ]"
  />
  <CompareReal :files="compareDefinitions" root="packages/core/src" />
  <CompareReal :files="compareRender" root="packages/core/src" />
  <CheckYourself :questions="questions" />
</template>

<style scoped>
.c18-tour {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.c18-tour-item {
  min-width: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c18-tour-title {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
}
.c18-tour-ticket {
  margin-right: 0.35rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 700;
}
.c18-tour-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}
.c18-tour-item :deep(pre) {
  margin-bottom: 0;
}
</style>
