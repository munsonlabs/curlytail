<script setup>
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

const bound = `{ "id": "title", "type": "Text", "props": { "variant": "title" }, "bind": { "text": "story.title" } }`

const parse = `/** A value path is "<source>.<keys>", "story.author.name", with a ! in front to negate it: "!story.isSaved". */
export function parsePath(path) {
  const negate = path.startsWith('!')
  const [source, ...keys] = (negate ? path.slice(1) : path).split('.')
  return { negate, source, keys }
}`

const readStep1 = `/** What \`keys\` reach in \`value\`: undefined as soon as one isn't there. */
export function readPath(value, keys) {
  let current = value
  for (const key of keys) {
    if (current == null) return undefined
    current = current[key]
  }
  return current
}`

const readStep2 = `import { unref } from 'vue'

/** What \`keys\` reach in \`value\`, through any refs on the way: undefined as soon as one isn't there. */
export function readPath(value, keys) {
  let current = unref(value)
  for (const key of keys) {
    if (current == null) return undefined
    current = unref(current[key])
  }
  return current
}`

const readStep3 = `import { unref } from 'vue'

/** Keys a path never reads: they'd reach into what every object is made from (\`story.title.constructor\`), not the data. */
const UNREADABLE = new Set(['__proto__', 'constructor', 'prototype'])

/** What \`keys\` reach in \`value\`, through any refs on the way: undefined as soon as one isn't there. */
export function readPath(value, keys) {
  let current = unref(value)
  for (const key of keys) {
    if (current == null || UNREADABLE.has(key)) return undefined
    current = unref(current[key])
  }
  return current
}`

const renderer = `import { inject, provide } from 'vue'
import { parsePath, readPath } from '../definitions/paths'

const RENDERER = Symbol('curlytail-renderer')

/**
 * What every node of one widget shares: reading a value path. \`values()\` is what paths read, by source
 * ({ story: { title } }), read each time so a change draws again.
 */
export function createRenderer({ values }) {
  function readValue(path) {
    const { negate, source, keys } = parsePath(path)
    const value = readPath(values()?.[source], keys)
    return negate ? !value : value
  }
  return { readValue }
}

export const provideRenderer = (renderer) => provide(RENDERER, renderer)
export const useRenderer = () => inject(RENDERER)`

const node = `const { readValue } = useRenderer()

const values = computed(() => {
  const values = {}
  for (const [name, prop] of Object.entries(spec.value?.props ?? {})) values[name] = props.node.props?.[name] ?? prop.default
  for (const [name, path] of Object.entries(props.node.bind ?? {})) values[name] = readValue(path) ?? props.node.props?.[name] ?? null
  return values
})`

const widget = `<script setup lang="ts">
import WidgetNode from './WidgetNode.vue'
import { createRenderer, provideRenderer } from './renderer'

defineOptions({ name: 'CurlytailWidget' })

const props = defineProps({
  definition: { type: Object, required: true },
  values: { type: Object, default: () => ({}) },
})

provideRenderer(createRenderer({ values: () => props.values }))
<\/script>`

const tryDefinition = {
  id: 'story-card',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '6px' },
    children: [
      { id: 'title', type: 'Text', props: { variant: 'title', text: 'Loading…' }, bind: { text: 'story.title' } },
      { id: 'by', type: 'Text', props: { variant: 'caption' }, bind: { text: 'story.author.name' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
    ],
  },
}
const tryData = {
  story: {
    title: 'The quiet comeback of the night train',
    author: { name: 'Ada Byron' },
    summary: 'Sleeper routes are back across Europe, and full.',
  },
}

const files = [
  { path: 'packages/core/src/definitions/paths.ts', change: 'new', note: 'parsePath, readPath' },
  { path: 'packages/core/src/render/renderer.ts', change: 'new' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'edit', note: 'bind' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'values' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'export parsePath, readPath' },
]

const tasks = [
  { id: 'values-parse', text: 'Make <code>packages/core/src/definitions/</code>, and write <code>parsePath</code> in <code>definitions/paths.ts</code>.' },
  { id: 'values-read', text: 'Write <code>readPath</code>: refs, missing values, and the keys it never reads.', hint: '<code>unref</code> gives a ref’s value, and anything else as it is, so it’s safe on every step.' },
  { id: 'values-renderer', text: 'Write <code>render/renderer.ts</code>: <code>createRenderer</code>, provided by <code>Widget</code> and used by <code>WidgetNode</code>.' },
  { id: 'values-bind', text: 'Read <code>bind</code> in <code>WidgetNode</code>, falling back to the node’s own value, then <code>null</code>.' },
  { id: 'values-export', text: 'Export <code>parsePath</code> and <code>readPath</code> from <code>editing.ts</code> (an editor reads paths; an app never needs to), and run <code>npm run check 2</code>.' },
]

const compare = [
  {
    path: 'definitions/paths.js',
    adds: [
      '<code>valuesInScope</code>: every path a node can read, typed, which an editor offers and validation checks (chapter 8).',
      'Paths that read inside a Repeat’s <code>item</code> (chapter 7) and the reserved names a widget reads itself.',
    ],
  },
  {
    path: 'render/renderer.js',
    adds: [
      'Paths read through the kit’s sources, set up as they’re reached (next chapter), and a widget’s own <code>state</code>.',
      'Running actions through the kit’s guard (chapter 4).',
    ],
  },
  { path: 'render/WidgetNode.vue', adds: ['A prop renamed since the widget was written still reads, under its new name (chapter 11).'] },
]

const questions = [
  {
    q: 'Why does a bound value that’s missing become <code>null</code>, not <code>undefined</code>?',
    a: 'Vue fills an <code>undefined</code> prop with the component’s own default, which might be something like “Text”. <code>null</code> means “nothing here”, so the block draws nothing.',
  },
  {
    q: 'Why does <code>readPath</code> refuse <code>constructor</code>?',
    a: 'Widgets come from outside the app’s code. <code>"story.title.constructor.constructor"</code> would reach JavaScript’s <code>Function</code>: a path must only ever read data.',
  },
  {
    q: 'Why does the renderer read <code>values()</code> as a function, not a value?',
    a: 'So each read goes through the prop as it is now, inside a computed: when the data changes, Vue sees the read and draws again.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      The card from chapter 1 always says the same thing. A real card shows <em>this</em> story’s title, and the next card
      the next story’s. The words can’t live in the widget: they have to come from the data, by name.
    </p>
  </Callout>

  <p>
    So a node <strong>binds</strong> a prop to a <strong>value path</strong>: <code>"story.title"</code> means “the
    <code>title</code> of the <code>story</code>”. In this chapter you write how a path is read, safely, and use it.
  </p>
  <CodeBlock :code="bound" lang="json" file="a bound node" :numbers="false" />

  <h2>Build it</h2>

  <Step :n="1" title="Split a path">
    <p>
      A path’s first part names a <strong>source</strong> (<code>story</code>), the rest are <strong>keys</strong> into
      it. A leading <code>!</code> negates the value, for conditions later: <code>"!story.isSaved"</code>.
    </p>
    <CodeBlock :code="parse" file="packages/core/src/definitions/paths.ts" />
  </Step>

  <Step :n="2" title="Walk the keys">
    <p>Each key steps one level in. The moment a value is missing, the answer is <code>undefined</code>, never an error:</p>
    <CodeBlock :code="readStep1" file="packages/core/src/definitions/paths.ts" />
  </Step>

  <Step :n="3" title="Read through refs">
    <p>
      An app’s data is often reactive: refs and computeds, sometimes refs inside objects. <code>unref</code> gives a ref’s
      value, and anything else as it is, so every step can use it:
    </p>
    <CodeBlock :code="readStep2" file="packages/core/src/definitions/paths.ts" :added="[1, 3, 5, 8]" />
  </Step>

  <Step :n="4" title="Never walk out of the data">
    <p>
      A widget is JSON from outside the app’s code: an editor, a server, an AI. A path must only ever read data, never what
      JavaScript makes every object from:
    </p>
    <CodeBlock :code="readStep3" file="packages/core/src/definitions/paths.ts" :added="[3, 4, 10]" />
    <Callout kind="why">
      <p>
        <code>"story.title.constructor.constructor"</code> reaches JavaScript’s <code>Function</code>. Nothing here calls it
        yet, but in chapter 4 paths name actions to call. Closing the door here, where every path is read, means it’s
        closed everywhere.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="One reader for the whole widget">
    <p>
      Every node of a widget reads paths the same way, from the same data. So <code>Widget</code> makes one
      <strong>renderer</strong> and provides it, and every <code>WidgetNode</code> below injects it:
    </p>
    <CodeBlock :code="renderer" file="packages/core/src/render/renderer.ts" />
  </Step>

  <Step :n="6" title="Bind a node’s props">
    <p>
      After a node’s own values, each bound prop reads its path. A missing value keeps the node’s own (“Loading…” until the
      data arrives), and with neither it’s <code>null</code>:
    </p>
    <CodeBlock :code="node" file="packages/core/src/render/WidgetNode.vue (script)" :added="[1, 6]" />
    <p><code>Widget</code> takes the values, by source, and provides the renderer:</p>
    <CodeBlock :code="widget" lang="vue" file="packages/core/src/render/Widget.vue (script)" :added="[3, 7, 9, 12]" />
  </Step>

  <TryIt
    :milestone="2"
    :definition="tryDefinition"
    :data="tryData"
    hint="Edit the data: remove the title (“Loading…” comes back), rename author, or bind a path that isn’t there."
  />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="2" />
  <SolutionPeek :milestone="2" :files="['packages/core/src/definitions/paths.ts', 'packages/core/src/render/renderer.ts', 'packages/core/src/render/WidgetNode.vue', 'packages/core/src/render/Widget.vue', 'packages/core/src/editing.ts']" />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
