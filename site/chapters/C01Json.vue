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

const definition = `{
  "id": "headline",
  "root": {
    "id": "card",
    "type": "Stack",
    "props": { "gap": "6px" },
    "children": [
      { "id": "title", "type": "Text", "props": { "text": "Rail strike called off", "variant": "title" } },
      { "id": "summary", "type": "Text", "props": { "text": "Unions accepted a revised offer." } }
    ]
  }
}`

const textBlock = `<script lang="ts">
/** What a Text is to the renderer: a line of words, drawn as a title, a body or a caption. */
export const spec = {
  type: 'Text',
  props: {
    text: { type: 'string', default: '' },
    variant: { type: 'enum', options: ['title', 'body', 'caption'], default: 'body' },
  },
}
<\/script>

<script setup lang="ts">
defineProps({ text: { type: [String, Number], default: '' }, variant: { type: String, required: true } })
<\/script>

<template>
  <p v-if="text !== '' && text != null" class="w-text" :class="\`w-text--\${variant}\`">{{ text }}</p>
</template>`

const stackBlock = `<script lang="ts">
export const spec = {
  type: 'Stack',
  container: true,
  props: {
    direction: { type: 'enum', options: ['column', 'row'], default: 'column' },
    gap: { type: 'string', default: '8px' },
  },
}
<\/script>

<script setup lang="ts">
defineProps({ direction: { type: String, required: true }, gap: { type: String, required: true } })
<\/script>

<template>
  <div class="w-stack" :style="{ flexDirection: direction, gap }"><slot /></div>
</template>`

const blocksIndex = `import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'

/** The blocks every widget can use, by type: each block's spec, with the component that draws it. */
export const builtinBlocks = {
  Stack: { ...stackSpec, component: Stack },
  Text: { ...textSpec, component: Text },
}`

const nodeStep1 = `<script setup lang="ts">
import { computed } from 'vue'
import { builtinBlocks } from '../blocks/builtin/index'

defineOptions({ name: 'WidgetNode' })

const props = defineProps({ node: { type: Object, required: true } })

const spec = computed(() => builtinBlocks[props.node.type])
<\/script>

<template>
  <component :is="spec.component" v-if="spec" :data-node-id="node.id" />
</template>`

const nodeStep2 = `<script setup lang="ts">
import { computed } from 'vue'
import { builtinBlocks } from '../blocks/builtin/index'

defineOptions({ name: 'WidgetNode' })

const props = defineProps({ node: { type: Object, required: true } })

const spec = computed(() => builtinBlocks[props.node.type])

/** Each prop the block has: the node's own value, else the block's default. */
const values = computed(() => {
  const values = {}
  for (const [name, prop] of Object.entries(spec.value?.props ?? {})) values[name] = props.node.props?.[name] ?? prop.default
  return values
})
<\/script>

<template>
  <component :is="spec.component" v-if="spec" v-bind="values" :data-node-id="node.id">
    <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" />
  </component>
</template>`

const widget = `<script setup lang="ts">
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })

/** A widget: its definition's tree, drawn from the root. */
defineProps({ definition: { type: Object, required: true } })
<\/script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>`

const entry = `export { default as Widget } from './render/Widget.vue'
export { builtinBlocks } from './blocks/builtin/index'`

const tryDefinition = {
  id: 'headline',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '6px' },
    children: [
      { id: 'title', type: 'Text', props: { text: 'Rail strike called off', variant: 'title' } },
      { id: 'summary', type: 'Text', props: { text: 'Unions accepted a revised offer just after 2am.' } },
      { id: 'ago', type: 'Text', props: { text: '12 minutes ago', variant: 'caption' } },
    ],
  },
}

const files = [
  { path: 'packages/core/src/blocks/builtin/Text.vue', change: 'new' },
  { path: 'packages/core/src/blocks/builtin/Stack.vue', change: 'new' },
  { path: 'packages/core/src/blocks/builtin/index.ts', change: 'new', note: 'builtinBlocks' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'new' },
  { path: 'packages/core/src/render/Widget.vue', change: 'new' },
  { path: 'packages/core/src/index.ts', change: 'edit', note: 'export Widget' },
]

const tasks = [
  { id: 'json-blocks', text: 'Make the folders <code>blocks/builtin/</code> and <code>render/</code> in <code>packages/core/src</code>, then write <code>blocks/builtin/Text.vue</code> and <code>blocks/builtin/Stack.vue</code>, each exporting its <code>spec</code>.', hint: 'A Vue file can have a plain <code>&lt;script&gt;</code> beside <code>&lt;script setup&gt;</code>: what it exports is importable as <code>{ spec }</code>.' },
  { id: 'json-index', text: 'Write <code>blocks/builtin/index.ts</code>: <code>builtinBlocks</code>, by type.' },
  { id: 'json-node', text: 'Write <code>render/WidgetNode.vue</code>: the block, its values (own or default), its children.', hint: 'Name the component (<code>defineOptions({ name: \'WidgetNode\' })</code>) so it can use itself for its children.' },
  { id: 'json-widget', text: 'Write <code>render/Widget.vue</code>, and export <code>Widget</code> from <code>packages/core/src/index.ts</code>.' },
  { id: 'json-check', text: 'Run <code>npm run check 1</code> until it’s green.' },
]

const compare = [
  {
    path: 'render/WidgetNode.vue',
    adds: [
      'Bindings, conditions (<code>if</code>), styles and states: chapters 2, 5 and 9.',
      'Named slots (a Card’s header) and blocks that repeat their children: chapter 7.',
      'Placeholders in an editor, so an empty block can still be seen and picked: chapter 12.',
    ],
  },
  {
    path: 'render/Widget.vue',
    adds: [
      'A kit and data (chapter 3), variants picked by width or data (chapter 6), and the theme’s tokens (chapter 9).',
      'An error in one widget draws its <code>fallback</code> slot rather than breaking the page.',
    ],
  },
  { path: 'blocks/builtin/Stack.vue', adds: ['More layout props (align, justify, wrap), and its look read from tokens, never hard-coded.'] },
]

const questions = [
  {
    q: 'Why does a block’s <code>spec</code> live beside its component, and not inside it?',
    a: 'Because a lot of Curlytail needs to know about a block without drawing it: validation, an editor’s prop panel, the AI, a server checking a release. A spec is plain data anyone can read; the component is only for drawing.',
  },
  {
    q: 'What happens to a node whose <code>type</code> the kit doesn’t know, and why not throw?',
    a: 'It draws nothing, and its siblings carry on. A widget published today may meet an older app that lacks a newer block: drawing what it can beats breaking the page.',
  },
  {
    q: 'Why does every node need an <code>id</code>?',
    a: 'It’s how anything refers to a node: an editor selecting it (<code>data-node-id</code>), a variant changing it, a list keying it. Ids are stable; positions aren’t.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      An app shows a story card. Changing its layout (the title above the picture, a badge for breaking news) means a new
      build of the app, a review, a release, and waiting for readers to update. What if the card weren’t code at all, but
      data the app draws?
    </p>
  </Callout>

  <p>
    That’s the whole idea of Curlytail: a widget is <strong>JSON</strong>, and a renderer turns it into components. In this
    chapter you write that renderer, in two small Vue files and two blocks.
  </p>

  <h2>Build it</h2>

  <Step :n="1" title="A widget is a tree of nodes">
    <p>
      A widget’s JSON is its <strong>definition</strong>. Its <code>root</code> is a node, and every node says which
      <strong>block</strong> draws it (<code>type</code>), what that block is given (<code>props</code>), and, for a
      container, its <code>children</code>:
    </p>
    <CodeBlock :code="definition" lang="json" file="headline.json" />
    <p>
      Every node has an <code>id</code>, unique in its tree. Nothing uses it yet, but everything will: an editor selects a
      node by it, a variant changes a node by it.
    </p>
  </Step>

  <Step :n="2" title="A block is a spec and a component">
    <p>
      A block has two halves. The <strong>spec</strong> is data: its type, and each prop with its type and default. The
      <strong>component</strong> draws it. One Vue file holds both: a plain <code>&lt;script&gt;</code> exports the spec,
      and <code>&lt;script setup&gt;</code> is the component.
    </p>
    <CodeBlock :code="textBlock" lang="vue" file="packages/core/src/blocks/builtin/Text.vue" />
    <p>A Stack is a container: it draws its children inside it, through its default slot.</p>
    <CodeBlock :code="stackBlock" lang="vue" file="packages/core/src/blocks/builtin/Stack.vue" />
    <Callout kind="why">
      <p>
        Specs are plain data so the rest of Curlytail can know about a block <em>without drawing it</em>. Validation checks
        a widget against specs, an editor builds its prop panel from them, a server checks a release against an app’s specs.
        None of them want a component.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="Blocks by type">
    <p>The renderer finds a block by a node’s <code>type</code>, so the blocks go in a lookup, each spec with its component:</p>
    <CodeBlock :code="blocksIndex" file="packages/core/src/blocks/builtin/index.ts" />
  </Step>

  <Step :n="4" title="Draw one node">
    <p>
      <code>WidgetNode</code> draws one node: it finds the node’s block and draws its component. A type nobody knows draws
      nothing (<code>v-if</code>), rather than breaking the page.
    </p>
    <CodeBlock :code="nodeStep1" lang="vue" file="packages/core/src/render/WidgetNode.vue" />
  </Step>

  <Step :n="5" title="Give it its props, and draw its children">
    <p>
      Each prop the block has gets the node’s own value, or the spec’s default. Then the node draws its children, each a
      <code>WidgetNode</code> of its own, inside its block: the component uses itself, so the tree draws all the way down.
    </p>
    <CodeBlock :code="nodeStep2" lang="vue" file="packages/core/src/render/WidgetNode.vue" :added="[11, 12, 13, 14, 15, 16, 20, 21, 22]" />
    <Callout kind="tip">
      <p>
        Only props in the spec are passed. A node with a prop its block doesn’t know (a typo, or a prop from a newer
        version) passes nothing for it, rather than leaking it onto the element.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="The widget around it">
    <p><code>Widget</code> is what an app uses: it takes the whole definition and draws its root.</p>
    <CodeBlock :code="widget" lang="vue" file="packages/core/src/render/Widget.vue" />
    <p>And your entry exports it:</p>
    <CodeBlock :code="entry" file="packages/core/src/index.ts" />
  </Step>

  <TryIt
    :milestone="1"
    :definition="tryDefinition"
    hint="Change a text, swap the order, set direction: row, or add a type that doesn’t exist."
  />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="1" />
  <SolutionPeek :milestone="1" :files="['packages/core/src/blocks/builtin/Text.vue', 'packages/core/src/blocks/builtin/Stack.vue', 'packages/core/src/blocks/builtin/index.ts', 'packages/core/src/render/WidgetNode.vue', 'packages/core/src/render/Widget.vue', 'packages/core/src/index.ts']" />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
