<script setup>
import { demoCard, demoKit, demoStories } from '../demo/demoKit.js'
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

const appSide = `// In an app: the composables it already has.
export function useStory(props) {
  const title = computed(() => props.story.title)
  const ago = computed(() => timeAgo(props.story.published))
  const isSaved = computed(() => saved.has(props.story.id))
  return { title, ago, isSaved }
}`

const source = `const storySource = {
  id: 'story',
  fields: {
    title: { type: 'string' },
    ago: { type: 'string' },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value.title),
    ago: computed(() => timeAgo(data.value.published)),
  }),
}`

const check = `const SOURCE_ID = /^[a-zA-Z][a-zA-Z0-9]*$/
const FIELD_TYPES = ['string', 'number', 'boolean', 'list', 'object', 'action']

/** What's wrong with a source, as a sentence, or nothing: createKit and defineSource ask the same. */
function sourceProblem(source) {
  if (!source || typeof source !== 'object') return 'is { id, fields, setup } or { id, fields, use }'
  const { id, setup, use, fields } = source
  if (!SOURCE_ID.test(id ?? '')) return 'needs an id, a name of letters and digits, starting with a letter: what a binding starts with'
  if (setup !== undefined && use !== undefined) return 'takes setup or use, not both'
  if (typeof setup !== 'function' && typeof use !== 'function') return 'needs setup ({ data, index, context }) => values, or use: a composable'
  for (const [name, field] of Object.entries(fields ?? {}))
    if (!FIELD_TYPES.includes(field?.type)) return \`field "\${name}" needs a type: one of \${FIELD_TYPES.join(', ')}\`
  return undefined
}`

const composable = `/**
 * A source's setup from a composable an app already has: use is called as a component would call it, with props
 * { [as]: the item, index }, read live from the widget's refs, so its computeds follow the item, and the app's context.
 */
export function composableSource({ use, as = 'item', ...source }) {
  const setup = ({ data, index, context }) =>
    use(
      {
        get [as]() {
          return data.value
        },
        get index() {
          return index.value
        },
      },
      context,
    )
  return { ...source, setup }
}

// kit/defineSource.js
import { composableSource } from './composableSource.js'

export function checkedSource(source, what) {
  const problem = sourceProblem(source)
  if (problem) throw new Error(\`[curlytail] \${what}\${source?.id ? \` "\${source.id}"\` : ''}: \${problem}\`)
  return source.use ? composableSource(source) : source
}

export const defineSource = (source) => checkedSource(source, 'defineSource')`

const kit = `import { builtinBlocks } from '../blocks/builtin/index.js'
import { checkedSource } from './defineSource.js'

const RESERVED_SOURCES = { item: 'is the current item of a Repeat', state: "is the widget's own state" }

/** A lookup with no prototype, so sources[id] finds only what's here, never toString and friends. */
const emptyLookup = () => Object.create(null)

function sourcesFrom(givenSources = []) {
  const sources = emptyLookup()
  for (const given of givenSources) {
    const source = checkedSource(given, 'source')
    if (Object.hasOwn(RESERVED_SOURCES, source.id)) throw new Error(\`[curlytail] "\${source.id}" \${RESERVED_SOURCES[source.id]}\`)
    if (sources[source.id]) throw new Error(\`[curlytail] two sources share the id "\${source.id}"\`)
    sources[source.id] = source
  }
  return sources
}

export const createKit = ({ id, sources, blocks } = {}) => ({ id, sources: sourcesFrom(sources), blocks: blocksFrom(blocks) })`

const sources = `/** A kit's sources as they're read: each set up the first time it's asked for, once, inside \`scope\`. */
export function sourcesIn(scope, specOf, setupWith) {
  const made = new Map()
  return (id) => {
    if (!made.has(id)) {
      const spec = specOf(id)
      if (!spec) return undefined
      made.set(id, scope.run(() => spec.setup(setupWith())))
    }
    return made.get(id)
  }
}`

const renderer = `export function createRenderer({ kit, data, index, context }) {
  const scope = effectScope()
  onScopeDispose(() => scope.stop())
  const source = sourcesIn(
    scope,
    (id) => kit().sources[id],
    () => ({ data, index, context: context() }),
  )

  function readValue(path) {
    const { negate, source: id, keys } = parsePath(path)
    const value = readPath(source(id), keys)
    return negate ? !value : value
  }

  return { kit, readValue }
}`

const widget = `const props = defineProps({
  kit: { type: Object, default: undefined },
  definition: { type: Object, required: true },
  data: { type: null, required: true },
  index: { type: Number, default: 0 },
  context: { type: null, required: false },
})

const injectedKit = injectKit()
const injectedContext = injectContext()
const kit = computed(() => {
  const found = props.kit ?? injectedKit
  if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass \`kit\` or call provideKit()')
  return found
})

provideRenderer(
  createRenderer({
    kit: () => kit.value,
    data: toRef(() => props.data),
    index: toRef(() => props.index),
    context: () => props.context ?? injectedContext,
  }),
)`

const usage = `const kit = createKit({ sources: [storySource], blocks: [imageBlock, badgeBlock] })

// One definition, any number of stories: each widget sets its sources up with its own.
<Widget v-for="story in stories" :key="story.id" :kit="kit" :definition="storyCard" :data="story" />`

const files = [
  { path: 'packages/core/src/kit/defineSource.js', change: 'new' },
  { path: 'packages/core/src/kit/composableSource.js', change: 'new' },
  { path: 'packages/core/src/kit/createKit.js', change: 'new' },
  { path: 'packages/core/src/kit/sources.js', change: 'new', note: 'sourcesIn' },
  { path: 'packages/core/src/kit/provide.js', change: 'new' },
  { path: 'packages/core/src/render/renderer.js', change: 'edit', note: 'sources, lazily' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'edit', note: 'blocks from the kit' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'kit, data, index, context' },
  { path: 'packages/core/src/index.js', change: 'edit', note: 'createKit, defineSource, provideKit' },
]

const tasks = [
  { id: 'kits-define', text: 'Make <code>packages/core/src/kit/</code>. Write <code>kit/composableSource.js</code>, then <code>kit/defineSource.js</code>: <code>sourceProblem</code>, <code>checkedSource</code> and <code>defineSource</code>.', hint: 'Getters on the props object are what keep a composable live: <code>props.story</code> reads <code>data.value</code> each time it’s asked.' },
  { id: 'kits-create', text: 'Write <code>kit/createKit.js</code>: sources and blocks in lookups with no prototype, refusing duplicates and reserved names.' },
  { id: 'kits-provide', text: 'Write <code>kit/provide.js</code>: <code>provideKit</code>, <code>injectKit</code> and <code>injectContext</code>.' },
  { id: 'kits-renderer', text: 'Write <code>kit/sources.js</code>, <code>sourcesIn</code>: set up lazily, once each, in a scope. The renderer uses it; <code>WidgetNode</code> takes blocks from the kit.' },
  { id: 'kits-widget', text: 'Give <code>Widget</code> its <code>kit</code>, <code>data</code>, <code>index</code> and <code>context</code>, and run <code>npm run check 3</code>.' },
]

const compare = [
  {
    path: 'kit/createKit.js',
    adds: [
      'Themes, tokens, icons, the <code>guard</code> and <code>track</code> hooks, a <code>fetch</code> and readers: everything an app lets widgets use.',
      'Every block checked as <code>defineBlock</code> checks it, so a misspelt key fails as the kit is made.',
      '<code>extendKit</code>: one kit with another’s sources and blocks added, for an app and its webview edited together.',
    ],
  },
  {
    path: 'kit/defineSource.js',
    adds: ['A list field’s <code>item</code> checked as a field itself, so a Repeat knows what each item has (chapter 7).'],
  },
  { path: 'kit/sources.js', adds: ['The lazy “set up once, in a scope” rule, shared by a widget, a layout and an item reader.'] },
  { path: 'render/renderer.js', adds: ['A widget’s own <code>state</code> and <code>fetch</code>, read under reserved names beside the kit’s sources.'] },
]

const questions = [
  {
    q: 'Why is a source set up the first time a binding reaches it, not when the widget is made?',
    a: 'A kit may have twenty sources and a widget read two. Setting up only what’s read keeps a feed of a hundred widgets cheap, and a source nobody reads never runs.',
  },
  {
    q: 'What does the effect scope buy?',
    a: 'Everything a source makes (its computeds, its watchers) belongs to that one widget, and stops when the widget goes. Without it, a scrolled-away card would keep its watchers running.',
  },
  {
    q: 'Why are the lookups made with <code>Object.create(null)</code>?',
    a: 'A plain object has <code>toString</code>, <code>constructor</code> and friends. A binding to <code>"toString.x"</code> must find no source, not a function from JavaScript.',
  },
  {
    q: 'Why is a kit a value you pass around, and not a registry you add to?',
    a: 'Two kits can share a page: an app and a webview, a feed and a shop. A global registry would make the second one’s blocks the first one’s too.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Chapter 2’s widget reads <code>values</code> the app works out ahead of time, for every widget, for every story. But
      an app already knows how to turn a story into a title, a time-ago and a “saved” flag: it has composables for that.
      Widgets should read what those composables give, worked out only when a widget needs it.
    </p>
  </Callout>

  <p>
    That’s a <strong>kit</strong>: everything an app lets its widgets use. Its <strong>sources</strong> say what bindings
    read (<code>story.title</code> is the <code>story</code> source’s <code>title</code>), and each gets its values from the
    app’s own code, set up with the widget’s data. Its <strong>blocks</strong> are the built-in ones and the app’s own.
  </p>
  <CodeBlock :code="appSide" file="the app’s own code" />

  <h2>Build it</h2>

  <Step :n="1" title="A source">
    <p>
      A source has an <code>id</code> (what a binding starts with), its <code>fields</code> (what it gives, typed, for
      editors and checks later), and a <code>setup</code>, which gets the widget’s <code>data</code> as a ref and returns
      the values:
    </p>
    <CodeBlock :code="source" file="a source" />
  </Step>

  <Step :n="2" title="Check it, in sentences">
    <p>
      A kit is made by a programmer, so a mistake in it throws, at once, with a sentence that says what’s wrong. (A widget
      is made by an editor, so a mistake in <em>it</em> will be returned and shown, never thrown: that’s chapter 8.)
    </p>
    <CodeBlock :code="check" file="packages/core/src/kit/defineSource.js" />
  </Step>

  <Step :n="3" title="Plug in a composable as it is">
    <p>
      Rewriting every composable as a <code>setup</code> would be busywork. So a source can name the composable,
      <code>use</code>, and the item’s name it expects, <code>as</code>. It’s called as a component would call it, with
      props whose getters read the widget’s refs, so its computeds follow the item as it changes:
    </p>
    <CodeBlock :code="composable" file="packages/core/src/kit/composableSource.js, then defineSource.js" :added="[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]" />
  </Step>

  <Step :n="4" title="A kit is a value">
    <p>
      <code>createKit</code> checks every source, and keeps sources and blocks in lookups with no prototype. A source can’t
      take a name a widget reads itself, like <code>item</code> in a Repeat:
    </p>
    <CodeBlock :code="kit" file="packages/core/src/kit/createKit.js" />
    <Callout kind="why">
      <p>
        A kit is a plain value, never a global registry. Two kits can share a page (an app and a webview, a feed and a
        shop), and a test can make a kit of its own without cleaning up after one.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="Set sources up lazily, once, in the widget’s scope">
    <p>
      The renderer now reads paths through the kit’s sources. A source is set up the first time a binding reaches it, once
      per widget, inside the widget’s own <strong>effect scope</strong>. That rule gets a file of its own,
      <code>kit/sources.js</code>, as in the prototype, where a layout uses it too:
    </p>
    <CodeBlock :code="sources" file="packages/core/src/kit/sources.js" />
    <p>The renderer reads paths through it:</p>
    <CodeBlock :code="renderer" file="packages/core/src/render/renderer.js" :added="[1, 2, 3, 4, 5, 6, 7, 8, 12]" />
    <Callout kind="why">
      <p>
        Lazy, because a kit may have twenty sources and a widget read two: a feed of a hundred cards sets up only what each
        card reads. In a scope, because everything a source makes, its computeds and watchers, belongs to that widget and
        stops when the widget goes.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="The widget takes a kit and data">
    <p>
      <code>Widget</code> takes the <code>kit</code>, the item it draws (<code>data</code>), its position
      (<code>index</code>) and the app’s <code>context</code>, falling back to what <code>provideKit()</code> gave so an app
      sets them once. <code>WidgetNode</code> now finds blocks in <code>kit().blocks</code>.
    </p>
    <CodeBlock :code="widget" file="packages/core/src/render/Widget.vue (script)" />
    <CodeBlock :code="usage" lang="vue" file="in an app" />
  </Step>

  <TryIt
    :milestone="3"
    :kit="demoKit"
    :definition="demoCard"
    :data="demoStories[0]"
    title="Try it: a kit with blocks of its own"
    hint="The kit has a story source, and Image and Badge blocks of its own. Edit the data, or bind story.ago."
  />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="3" />
  <SolutionPeek :milestone="3" :files="['packages/core/src/kit/composableSource.js', 'packages/core/src/kit/defineSource.js', 'packages/core/src/kit/sources.js', 'packages/core/src/kit/createKit.js', 'packages/core/src/kit/provide.js', 'packages/core/src/render/renderer.js', 'packages/core/src/render/Widget.vue', 'packages/core/src/render/WidgetNode.vue', 'packages/core/src/index.js']" />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
