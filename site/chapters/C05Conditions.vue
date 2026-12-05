<script setup>
import { matchItems, matchKit, matchWidgets } from '../demo/c05Kit.js'
import Callout from '../components/Callout.vue'
import CheckYourself from '../components/CheckYourself.vue'
import CodeBlock from '../components/CodeBlock.vue'
import CompareReal from '../components/CompareReal.vue'
import FileTree from '../components/FileTree.vue'
import FinishLine from '../components/FinishLine.vue'
import SolutionPeek from '../components/SolutionPeek.vue'
import Step from '../components/Step.vue'
import TryIt from '../components/TryIt.vue'
import YourTurn from '../components/YourTurn.vue'
import C05MatchPreview from './parts/C05MatchPreview.vue'

const example = `{
  "id": "quote-card",
  "match": [{ "path": "type", "op": "equals", "value": "quote" }],
  "root": {
    "id": "card",
    "type": "Stack",
    "children": [
      { "id": "quote", "type": "Text", "props": { "variant": "title" }, "bind": { "text": "story.quote" } },
      { "id": "by", "type": "Text", "if": "story.by", "bind": { "text": "story.by" } }
    ]
  }
}`

const appSide = `<!-- The app hands over every item, and the library picks the widget. -->
<Widget v-for="item in feed" :key="item.id" :kit="kit" :definitions="library" :data="item">
  <template #fallback="{ data }"><OldCard :item="data" /></template>
</Widget>`

const paths = `import { unref } from 'vue'

/** A path without the \`!\` before it that negates it (\`!story.isSaved\`). */
export const withoutNot = (path) => (typeof path === 'string' && path.startsWith('!') ? path.slice(1) : path)

/** A value path is \`"<source>.<keys>"\`, \`"story.author.name"\`, with a \`!\` in front to negate it: \`"!story.isSaved"\`. */
export function parsePath(path) {
  const bare = withoutNot(path)
  const [source, ...keys] = bare.split('.')
  return { negate: bare !== path, source, keys }
}

// … UNREADABLE and readPath, as before

/** Reads raw data by a dotted path (\`author.name\`), as a widget's \`match\` does. */
export const readDataPath = (data, path) => readPath(data, path.split('.'))`

const ops = `import { readDataPath, withoutNot } from './paths.js'

/** What a condition can test. \`!\` before its path negates it. */
export const CONDITION_OPS = ['equals', 'in', 'includes', 'includesAny', 'exists']

/** Whether a condition's \`op\` tests against a list of values (\`in\`, \`includesAny\`), so its value is one. */
export const takesList = (op) => op === 'in' || op === 'includesAny'

function testValue(op, value, expected) {
  if (op === 'equals') return value === expected
  if (op === 'in') return Array.isArray(expected) && expected.includes(value)
  if (op === 'includes') return (Array.isArray(value) || typeof value === 'string') && value.includes(expected)
  // Any of them: a story with any of some tags.
  if (op === 'includesAny')
    return (Array.isArray(value) || typeof value === 'string') && Array.isArray(expected) && expected.some((e) => value.includes(e))
  if (op === 'exists') return value != null
  return false
}`

const grammar = `"if": "story.image"
"if": "!story.isSaved"
"if": { "path": "story.tags", "op": "includes", "value": "breaking" }
"if": { "any": ["story.isBreaking", { "path": "story.section", "op": "equals", "value": "Travel" }] }
"if": { "all": ["story.image", { "any": ["story.isBreaking", "story.isLive"] }] }`

const holds = `/**
 * A test, wherever an \`if\` is read (a node's, a variant's rule, a widget's \`match\`): a path, which holds when its value
 * is truthy (\`"story.isSaved"\`); a condition on it, \`{ path, op, value? }\`; or several, as \`{ any: [tests] }\` (one of
 * them holds) or \`{ all: [tests] }\` (every one does), nested as deep as they need. \`!\` before a path negates it.
 */

/** A single test's path: a path's own, or a condition's. */
export const ifPath = (test) => (typeof test === 'string' ? test : test?.path)

/** Whether there's a test at all: a rule with none holds for anything. */
export const hasTest = (test) => test != null && test !== ''

/** Whether a test holds, reading each path with \`readValue\`. */
export function ifHolds(test, readValue) {
  if (Array.isArray(test?.any)) return test.any.some((one) => ifHolds(one, readValue))
  if (Array.isArray(test?.all)) return test.all.every((one) => ifHolds(one, readValue))
  const path = ifPath(test) ?? ''
  const bare = withoutNot(path)
  const value = readValue(bare)
  const holds = typeof test === 'string' ? !!value : testValue(test.op, value, test.value)
  return bare !== path ? !holds : holds
}`

const matching = `/** Whether every test in a list holds (a widget's \`match\`): with none, always. */
export const allHold = (tests, readValue) => (tests ?? []).every((test) => ifHolds(test, readValue))

/** Reads an item's own data by path, as \`match\` does: no kit, no sources, the data as it came. */
export const dataReader = (data) => (path) => readDataPath(data, path)

/** Whether a test holds for the raw data. */
export function conditionHolds(condition, data) {
  return ifHolds(condition, dataReader(data))
}

/** Whether every test in a definition's \`match\` holds for the data. */
export function definitionMatches(definition, data) {
  return allHold(definition.match, dataReader(data))
}

/** The first definition whose \`match\` holds for the data. */
export function matchDefinition(data, definitions) {
  return definitions.find((d) => definitionMatches(d, data))
}`

const editing = `// What an editor uses beside what an app does (\`@curlytail/core/editing\`).
export { parseAction, parsePath, readPath } from './definitions/paths.js'
export { CONDITION_OPS, hasTest, matchDefinition, takesList } from './definitions/match.js'`

const node = `import { computed } from 'vue'
import { ifHolds } from '../definitions/match.js'
import { useRenderer } from './renderer.js'

// … the props, and what the renderer gives

const spec = computed(() => kit().blocks[props.node.type])
const shown = computed(() => !!spec.value && (!props.node.if || ifHolds(props.node.if, readValue)))

// … values and onClick, as before
<\/script>

<template>
  <component :is="spec.component" v-if="shown" v-bind="values" :data-node-id="node.id" :class="{ 'is-clickable': onClick }" :onClick="onClick">
    <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" />
  </component>
</template>`

const widget = `import { matchDefinition } from '../definitions/match.js'

const props = defineProps({
  kit: { type: Object, default: undefined },
  definition: { type: Object, default: undefined },
  definitions: { type: Array, default: undefined },
  data: { type: null, required: true },
  index: { type: Number, default: 0 },
  context: { type: null, required: false },
})

// … the kit, as before

const definition = computed(() => props.definition ?? (props.definitions ? matchDefinition(props.data, props.definitions) : undefined))

provideRenderer(
  createRenderer({
    kit: () => kit.value,
    data: toRef(() => props.data),
    index: toRef(() => props.index),
    context: () => props.context ?? injectedContext,
    widget: () => definition.value?.id,
  }),
)
<\/script>

<template>
  <div v-if="definition" class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>`

const files = [
  { path: 'packages/core/src/definitions/match.js', change: 'new' },
  { path: 'packages/core/src/definitions/paths.js', change: 'edit', note: 'withoutNot, readDataPath' },
  { path: 'packages/core/src/editing.js', change: 'edit', note: 'export the tests' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'edit', note: 'if' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'definitions, fallback' },
]

const tasks = [
  { id: 'conditions-paths', text: 'In <code>definitions/paths.js</code>, write <code>withoutNot</code> (and use it in <code>parsePath</code>) and <code>readDataPath</code>.' },
  {
    id: 'conditions-ops',
    text: 'Write <code>definitions/match.js</code>: <code>CONDITION_OPS</code>, <code>takesList</code> and <code>testValue</code>.',
    hint: '<code>includes</code> works on a list and on text alike: both have <code>.includes</code>. Check which it is first, so a number never reaches it.',
  },
  { id: 'conditions-holds', text: 'Write <code>ifPath</code>, <code>hasTest</code> and <code>ifHolds</code>: a path, a condition, <code>{ any }</code> and <code>{ all }</code>, and a <code>!</code> that negates the whole test.' },
  { id: 'conditions-match', text: 'Write <code>allHold</code>, <code>dataReader</code>, <code>conditionHolds</code>, <code>definitionMatches</code> and <code>matchDefinition</code>, and export the four an editor needs from <code>editing.js</code>.' },
  { id: 'conditions-if', text: 'Draw a node only while its <code>if</code> holds, in <code>WidgetNode</code>.' },
  { id: 'conditions-widget', text: 'Give <code>Widget</code> its <code>definitions</code> and <code>fallback</code> slot, and run <code>npm run check 5</code>.' },
]

const compare = [
  {
    path: 'definitions/match.js',
    adds: [
      '<code>testShapeIssue</code> and <code>validateMatch</code>: a list alone, an empty <code>any</code> or an unknown <code>op</code> said as a sentence, never a test that quietly fails (chapter 8).',
      '<code>shadowedBy</code>: a widget that can never be picked, because one before it takes everything it would, so an editor can warn.',
      '<code>matchDefinition</code> never picks a component: a reusable piece of other widgets, not one of its own.',
    ],
  },
  {
    path: 'render/WidgetNode.vue',
    adds: [
      'An <code>if</code> read with the node’s locals, so a node in a Repeat can test its own <code>item</code> (chapter 7).',
      '<code>styleWhen</code>: styles that apply while a test holds, read by the same <code>ifHolds</code>.',
    ],
  },
  {
    path: 'render/Widget.vue',
    adds: [
      'A widget picked from <code>definitions</code> can draw widgets inside it, which pick from the same list, and never itself.',
      'The picked definition is read up to this version of Curlytail before it’s drawn (chapter 11).',
    ],
  },
]

const questions = [
  {
    q: 'Why does <code>match</code> read the item’s own data (<code>type</code>), when a node’s <code>if</code> reads through the kit (<code>story.image</code>)?',
    a: 'Matching happens before there’s a widget: it picks which one to draw. Reading through the kit would mean setting sources up for every widget in the library, for every item. The item as it came is enough to say what kind it is, and costs nothing.',
  },
  {
    q: 'Why isn’t a list on its own a test, as <code>"if": ["story.image", "story.isLive"]</code>?',
    a: 'It would leave a guess: both, or either? Different people would read it differently, and the widget would be wrong for half of them. <code>{ "any": [...] }</code> and <code>{ "all": [...] }</code> say it.',
  },
  {
    q: 'Two widgets both match breaking news. Which is drawn, and why is that the rule?',
    a: 'The first in the list. Order is something a person can see and change: the narrowest widget goes first. A rule like “the most specific wins” would need a meaning of “specific” that sooner or later surprises someone.',
  },
  {
    q: 'Why does <code>Widget</code> draw a <code>fallback</code> slot rather than throw when nothing matches?',
    a: 'A feed can hold a kind of item no widget takes yet (a video, before anyone made a video card). The app knows best what to show for it, maybe its old card, maybe nothing, and the rest of the feed carries on.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      A feed holds more than one kind of thing: articles, breaking news, quotes, videos. Each wants its own card, and one
      card wants parts that come and go (a picture when there is one, a badge only for analysis). Today the app decides,
      in code: one more <code>v-if</code> and one more release for every new kind.
    </p>
  </Callout>

  <p>
    So the JSON decides. A node’s <code>if</code> says when it’s drawn, and a widget’s <code>match</code> says which
    items it’s for. The app hands <code>Widget</code> the whole library and an item, and it draws the first widget whose
    <code>match</code> holds:
  </p>
  <CodeBlock :code="example" lang="json" file="quote-card.json" />
  <CodeBlock :code="appSide" lang="vue" file="in an app" />

  <h2>Build it</h2>

  <Step :n="1" title="The ! on its own, and reading raw data">
    <p>
      A <code>!</code> before a path negates it. Conditions need to take it off too, so it gets a function of its own,
      <code>withoutNot</code>, and <code>parsePath</code> uses it. <code>readDataPath</code> reads an item’s own data by a
      dotted path, <code>"author.name"</code>, with no source in front: the way <code>match</code> reads.
    </p>
    <CodeBlock :code="paths" file="packages/core/src/definitions/paths.js" :added="[3, 4, 8, 9, 10, 15, 16]" />
  </Step>

  <Step :n="2" title="Five tests">
    <p>
      A <strong>condition</strong> is a path, an <code>op</code> and maybe a <code>value</code>. There are five ops:
      <code>equals</code>; <code>in</code>, the value is one of a list; <code>includes</code>, a list or text has the
      value; <code>includesAny</code>, it has any of several; and <code>exists</code>, it isn’t <code>null</code> or
      missing. <code>takesList</code> says which two take a list, for an editor’s input and chapter 8’s checks.
    </p>
    <CodeBlock :code="ops" file="packages/core/src/definitions/match.js" />
    <p>
      Every op checks the shapes it’s given before it uses them: <code>includes</code> on a number answers
      <code>false</code>, never throws. A test is something an editor wrote, about data that might not look as expected.
    </p>
  </Step>

  <Step :n="3" title="One grammar for every test">
    <p>
      A <strong>test</strong> is any of these, nested as deep as it needs: a path alone, which holds when its value is
      truthy; a condition; or <code>{ any: [...] }</code> and <code>{ all: [...] }</code> of other tests.
    </p>
    <CodeBlock :code="grammar" lang="json" file="tests, from simple to nested" :numbers="false" />
    <p>
      <code>ifHolds</code> reads one. It doesn’t read paths itself: it’s given <code>readValue</code>, so the same grammar
      works through a kit (a node’s <code>if</code>) and on raw data (<code>match</code>). A <code>!</code> before a
      condition’s path negates the whole test: <code>{ "path": "!image", "op": "exists" }</code> holds when there’s no
      image.
    </p>
    <CodeBlock :code="holds" file="packages/core/src/definitions/match.js (next)" />
    <Callout kind="why">
      <p>
        Not a list alone. <code>"if": ["story.image", "story.isLive"]</code> could mean both or either, and half the
        people who read it would guess wrong. Naming <code>any</code> or <code>all</code> costs a few characters and leaves
        nothing to guess. A list here holds for nothing; chapter 8 says why, in a sentence.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="Match a widget to an item">
    <p>
      A widget’s <code>match</code> is a list, and it means one thing only: every test in it holds. No
      <code>match</code> at all holds for anything, so a catch-all card goes last. <code>matchDefinition</code> picks the
      first definition that matches:
    </p>
    <CodeBlock :code="matching" file="packages/core/src/definitions/match.js (the end)" />
    <p>
      <code>conditionHolds</code> is one test on raw data, and <code>definitionMatches</code> one definition; chapter 10’s
      library uses it to pick a widget before it has loaded the widget’s file. An editor needs the ops and the pick:
    </p>
    <CodeBlock :code="editing" file="packages/core/src/editing.js" :added="[3]" />
    <Callout kind="why">
      <p>
        <code>match</code> reads the item as it came, through <code>dataReader</code>, not through the kit. Matching
        happens before there’s a widget: setting sources up for every widget in the library, for every item, to say which
        one to draw, would cost more than drawing it.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="A node’s if">
    <p>
      A node with an <code>if</code> is drawn only while its test holds, read through the renderer like a binding. With
      <code>v-if</code>, a hidden node isn’t drawn at all, and nothing below it reads a value:
    </p>
    <CodeBlock :code="node" lang="vue" file="packages/core/src/render/WidgetNode.vue" :added="[2, 8, 14]" />
  </Step>

  <Step :n="6" title="Many definitions, and a fallback">
    <p>
      <code>Widget</code> takes <code>definitions</code> as well as <code>definition</code>: given one, it draws that; given
      many, it draws the first whose <code>match</code> holds, and picks again when the data changes. When none matches, it
      draws its <code>fallback</code> slot, handed the data, so the app decides what an unknown item looks like:
    </p>
    <CodeBlock :code="widget" lang="vue" file="packages/core/src/render/Widget.vue" :added="[1, 5, 6, 14, 22, 28, 31]" />
    <Callout kind="why">
      <p>
        The first match wins, so <strong>order is the tie-break</strong>. Breaking news is an article too: put the breaking
        card first, or the story card takes it. Order is something a person can see and drag in an editor; “the most
        specific wins” would need a meaning of specific that sooner or later surprises someone.
      </p>
    </Callout>
  </Step>

  <C05MatchPreview />

  <TryIt
    :milestone="5"
    :kit="matchKit"
    :definition="matchWidgets[2]"
    :data="matchItems[0].item"
    title="Try it: a node’s if"
    hint="In the data, delete the image (the picture goes, and nothing’s left behind), or make the type analysis (the badges swap)."
  />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="5" />
  <SolutionPeek
    :milestone="5"
    :files="[
      'packages/core/src/definitions/paths.js',
      'packages/core/src/definitions/match.js',
      'packages/core/src/editing.js',
      'packages/core/src/render/WidgetNode.vue',
      'packages/core/src/render/Widget.vue',
    ]"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
