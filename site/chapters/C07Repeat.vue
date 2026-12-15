<script setup>
import { c07Briefing, c07Kit, c07List } from '../demo/c07Kit.js'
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

const example = `{
  "id": "stories",
  "type": "Repeat",
  "bind": { "items": "briefing.stories" },
  "children": [
    { "id": "title", "type": "Text", "bind": { "text": "item.title" } },
    { "id": "end", "type": "Text", "if": "repeat.last", "props": { "text": "All caught up" } }
  ]
}`

const scope = `/**
 * The names a widget reads values under that aren't the kit's sources: one place for them, so the renderer, the
 * validator and \`createKit\` agree. Nothing here is Vue.
 */

/** The current item of the innermost Repeat: \`item.title\`. */
export const ITEM_SOURCE = 'item'

/** Where the current item sits in its Repeat: \`repeat.first\`, \`repeat.number\`. */
export const REPEAT_SOURCE = 'repeat'

/** The ids a kit's sources can't take, and why: a widget reads these itself, so a source by that name would never be reached. */
export const RESERVED_SOURCES = {
  [ITEM_SOURCE]: 'is the current item of a Repeat',
  [REPEAT_SOURCE]: 'is where the current item sits in its Repeat',
  state: "is the widget's own state",
}

/** The \`repeat.*\` fields: where the current item sits in its Repeat. */
export const positionFields = {
  index: { type: 'number', description: 'Position from 0' },
  number: { type: 'number', description: 'Position from 1' },
  first: { type: 'boolean', description: 'The first item' },
  last: { type: 'boolean', description: 'The last item' },
  count: { type: 'number', description: 'How many items are shown' },
}

/** The \`repeat.*\` values for the item at \`index\` of \`count\`. */
export const repeatPosition = (index, count) => ({ index, number: index + 1, first: index === 0, last: index === count - 1, count })`

const createKitHead = `import { builtinBlocks } from '../blocks/builtin/index'
import { RESERVED_SOURCES } from '../scope'
import { checkedSource } from './defineSource'

/** A lookup with no prototype, so \`sources[id]\` finds only what's here, never \`toString\` and friends. */
const emptyLookup = () => Object.create(null)`

const repeatBlock = `<script lang="ts">
/**
 * What a Repeat is to the renderer: its children drawn once per item of the list \`items\` is bound to, each reading
 * \`item\`, and \`repeat\` for where it is in the list. A \`limit\` over 0 draws that many at most.
 */
export const spec = {
  type: 'Repeat',
  container: true,
  repeats: true,
  props: {
    items: { type: 'string', default: '', accepts: ['list'] },
    limit: { type: 'number', default: 0 },
    direction: { type: 'enum', options: ['column', 'row'], default: 'column' },
    gap: { type: 'string', default: '8px' },
  },
}
<\/script>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  items: { type: null, default: undefined },
  limit: { type: Number, default: 0 },
  direction: { type: String, required: true },
  gap: { type: String, required: true },
})

const shown = computed(() => {
  const all = Array.isArray(props.items) ? props.items : []
  return props.limit > 0 ? all.slice(0, props.limit) : all
})
<\/script>

<template>
  <div v-if="shown.length" class="w-repeat" :style="{ flexDirection: direction, gap }">
    <template v-for="(item, index) in shown" :key="index">
      <slot :item="item" :index="index" :count="shown.length" />
    </template>
  </div>
</template>

<style>
.w-repeat {
  display: flex;
}
</style>`

const readValue = `  /** A path's value: from \`locals\` first (a Repeat's \`item\` and \`repeat\`), else from the kit's source of that name. */
  function readValue(path, locals = {}) {
    const { negate, source: id, keys } = parsePath(path)
    const value = Object.hasOwn(locals, id) ? readPath(locals[id], keys) : readPath(source(id), keys)
    return negate ? !value : value
  }`

const runLocals = `  function run(node, binding, locals) {
    const { action, arg } = parseAction(binding)
    const fn = readValue(action, locals)
    const value = arg ? readValue(arg, locals) : undefined
    // …the guard and track, as in chapter 4
  }

  /** A node's click handler, when its \`on\` has a click: undefined when it hasn't. */
  function clickHandler(node, locals) {
    const binding = node.on?.click
    if (!binding) return undefined
    return (event) => {
      // A handled click belongs to this node, not to a clickable one around it (the Save button inside a tappable card).
      event.stopPropagation()
      run(node, binding, locals)
    }
  }`

const nodeScript = `import { repeatPosition } from '../scope'
import { useRenderer } from './renderer'

const props = defineProps({
  node: { type: Object, required: true },
  locals: { type: Object, required: true },
})
const { kit, readValue, clickHandler } = useRenderer()
const read = (path) => readValue(path, props.locals)

const spec = computed(() => kit().blocks[props.node.type])
const shown = computed(() => !!spec.value && (!props.node.if || ifHolds(props.node.if, read)))

// …values, as before, but each bound prop is read(path): values[name] = read(path) ?? …

const onClick = computed(() => clickHandler(props.node, props.locals))

// A block that repeats (a Repeat) draws its children once per item, each reading \`item\` and \`repeat\`.
const repeats = computed(() => !!spec.value?.repeats)`

const nodeTemplate = `<template>
  <component :is="spec.component" v-if="shown" v-bind="values" :data-node-id="node.id" :class="{ 'is-clickable': onClick }" :onClick="onClick">
    <template v-if="repeats && node.children?.length" #default="{ item, index, count }">
      <WidgetNode v-for="child in node.children" :key="child.id" :node="child" :locals="{ ...locals, item, repeat: repeatPosition(index, count) }" />
    </template>
    <template v-else #default>
      <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" :locals="locals" />
    </template>
  </component>
</template>`

const widgetRoot = `// The root reads no locals: only a Repeat's children have them.
const NO_LOCALS = Object.freeze({})

const resolved = computed(() => definition.value && applyVariant(definition.value, active.value))
<\/script>

<template>
  <div v-if="resolved" ref="root" class="w-root" :data-widget="resolved.id" :data-variant="active">
    <WidgetNode :node="resolved.root" :locals="NO_LOCALS" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>`

const nested = `{ "id": "list", "type": "Repeat", "bind": { "items": "briefing.stories" }, "children": [
  { "id": "tags", "type": "Repeat", "bind": { "items": "item.tags" }, "children": [
    { "id": "tag", "type": "Text", "bind": { "text": "item" } }
  ] }
] }`

const slots = `/**
 * What a container's slots take. A block names its slots, each with what it takes, in one place:
 * \`slots: { header: {}, footer: { accepts: ['Button'] } }\`, and \`default\` for where children with no \`slot\` go, when
 * that has rules too. A slot's \`accepts\` lists the block types it takes; any, when it doesn't say.
 */
export const DEFAULT_SLOT = 'default'

/** The slot a child goes in: the one it names, or the default when it names none (\`""\` too). */
export const slotOf = (child) => child.slot || DEFAULT_SLOT

/** A slot's rules, by its name (the default, with none). */
export const slotRule = (spec, slot) => spec?.slots?.[slot || DEFAULT_SLOT]

/** A block's named slots, not its default: what a child's \`slot\` may name. */
export const slotNames = (spec) => Object.keys(spec?.slots ?? {}).filter((name) => name !== DEFAULT_SLOT)

/** Whether \`slot\` of a block (its default, with none) takes a block of \`type\`. */
export function slotAccepts(spec, slot, type) {
  const accepts = slotRule(spec, slot)?.accepts
  return !accepts || accepts.includes(type)
}`

const card = `<script lang="ts">
/** What a Card is to the renderer: a raised box with a body, and a header, a picture's place and a footer by name. */
export const spec = {
  type: 'Card',
  container: true,
  clickable: true,
  slots: { header: {}, media: {}, footer: {} },
  props: {
    gap: { type: 'string', default: '8px' },
  },
}
<\/script>

<script setup lang="ts">
defineProps({ gap: { type: String, required: true } })
<\/script>

<template>
  <div class="w-card">
    <div v-if="$slots.media" class="w-card-media"><slot name="media" /></div>
    <div v-if="$slots.header" class="w-card-header" :style="{ gap }"><slot name="header" /></div>
    <div v-if="$slots.default" class="w-card-body" :style="{ gap }"><slot /></div>
    <div v-if="$slots.footer" class="w-card-footer" :style="{ gap }"><slot name="footer" /></div>
  </div>
</template>`

const builtinIndex = `import Button, { spec as buttonSpec } from './Button.vue'
import Card, { spec as cardSpec } from './Card.vue'
import Repeat, { spec as repeatSpec } from './Repeat.vue'
import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'

/** The blocks every widget can use, by type: each block's spec, with the component that draws it. */
export const builtinBlocks = {
  Button: { ...buttonSpec, component: Button },
  Card: { ...cardSpec, component: Card },
  Repeat: { ...repeatSpec, component: Repeat },
  Stack: { ...stackSpec, component: Stack },
  Text: { ...textSpec, component: Text },
}`

const slotted = `import { slotOf } from '../definitions/slots'

/** A container's children by the slot each goes in: \`{ default: [...], header: [...] }\`. */
const slotted = computed(() => {
  const groups = {}
  if (!spec.value?.container || repeats.value) return groups
  for (const child of props.node.children ?? []) (groups[slotOf(child)] ??= []).push(child)
  return groups
})`

const slottedTemplate = `    <template v-if="repeats && node.children?.length" #default="{ item, index, count }">
      <WidgetNode v-for="child in node.children" :key="child.id" :node="child" :locals="{ ...locals, item, repeat: repeatPosition(index, count) }" />
    </template>
    <template v-for="(children, name) in slotted" :key="name" #[name]>
      <WidgetNode v-for="child in children" :key="child.id" :node="child" :locals="locals" />
    </template>`

const editing = `export { slotAccepts, slotNames } from './definitions/slots'`

const files = [
  { path: 'packages/core/src/scope.ts', change: 'new', note: 'reserved names, repeatPosition' },
  { path: 'packages/core/src/blocks/builtin/Repeat.vue', change: 'new' },
  { path: 'packages/core/src/blocks/builtin/Card.vue', change: 'new' },
  { path: 'packages/core/src/blocks/builtin/index.ts', change: 'edit', note: 'Card, Repeat' },
  { path: 'packages/core/src/definitions/slots.ts', change: 'new' },
  { path: 'packages/core/src/kit/createKit.ts', change: 'edit', note: 'RESERVED_SOURCES from scope.ts' },
  { path: 'packages/core/src/render/renderer.ts', change: 'edit', note: 'locals' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'edit', note: 'repeats, slots' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'NO_LOCALS' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'slotAccepts, slotNames' },
]

const tasks = [
  { id: 'repeat-scope', text: 'Write <code>packages/core/src/scope.ts</code>: the reserved names, <code>positionFields</code> and <code>repeatPosition</code>. Have <code>createKit</code> import <code>RESERVED_SOURCES</code> from it.' },
  { id: 'repeat-block', text: 'Write <code>blocks/builtin/Repeat.vue</code>, with <code>repeats: true</code> and a <code>limit</code>, and add it to the built-in blocks.' },
  { id: 'repeat-locals', text: 'Give the renderer’s <code>readValue</code>, <code>run</code> and <code>clickHandler</code> a <code>locals</code> argument, read first.', hint: '<code>Object.hasOwn(locals, id)</code>, not <code>locals[id]</code>: an item can be <code>0</code>, <code>""</code> or <code>null</code> and still be the item.' },
  { id: 'repeat-node', text: 'Give <code>WidgetNode</code> its <code>locals</code> prop, and draw a repeating block’s children once per item with <code>{ ...locals, item, repeat }</code>. <code>Widget</code> passes <code>NO_LOCALS</code> to the root.' },
  { id: 'repeat-slots', text: 'Write <code>definitions/slots.ts</code> and <code>blocks/builtin/Card.vue</code>, put each child in its slot in <code>WidgetNode</code>, export <code>slotAccepts</code> and <code>slotNames</code> from <code>editing.ts</code>, and run <code>npm run check 7</code>.' },
]

const compare = [
  {
    path: 'scope.js',
    adds: [
      'More reserved names: <code>props</code> (what a component is given) and <code>fetch</code> (what a widget fetches), with <code>state</code> and its <code>toggle</code> action.',
      '<code>NAME_PATTERN</code> and <code>NAME_RULE</code>: the one rule for a name a path reads under, shared by sources, components and fetches.',
    ],
  },
  {
    path: 'blocks/builtin/Repeat.vue',
    adds: [
      'Three layouts, <code>stack</code>, <code>grid</code> and <code>carousel</code>, with columns, wrapping, arrows and dots.',
      'Each item in a <code>w-repeat-item</code> wrapper drawn as <code>display: contents</code>, so the layout sees the children.',
    ],
  },
  {
    path: 'definitions/slots.js',
    adds: [
      'A slot’s <code>max</code> (how many it takes) and <code>label</code> (what an editor calls it), with <code>slotHasRoom</code> and <code>slotLabel</code>.',
      '<code>zoneLabel</code>: what an editor shows in an empty slot, so a block’s empty rail can be seen and filled.',
    ],
  },
  {
    path: 'render/WidgetNode.vue',
    adds: [
      'Empty slots with rules drawn as drop zones in an editor, and a placeholder for a block that drew nothing.',
      'A node’s own <code>style</code>, styles that hold under a condition, and its states (hover, pressed).',
    ],
  },
  {
    path: 'render/renderer.js',
    adds: ['<code>state</code> and <code>fetch</code> read beside the locals, each under its reserved name.'],
  },
]

const questions = [
  {
    q: 'Why is <code>item</code> a local, read before the kit’s sources, and not a source of its own?',
    a: 'A source is set up once per widget, but each repeated child needs a different item. Locals are handed down the tree, so every copy of the children reads its own, without setting anything up again.',
  },
  {
    q: 'Why can a kit’s source never be called <code>item</code> or <code>repeat</code>?',
    a: 'Locals are read first, so inside a Repeat such a source could never be reached, and outside one it would quietly mean something else. <code>createKit</code> refuses it, with a sentence, before a widget can trip over it.',
  },
  {
    q: 'Two Repeats, one inside the other: which <code>item</code> does a child read?',
    a: 'The innermost one’s. Each Repeat spreads its parent’s locals and puts its own <code>item</code> over them, so the outer item is shadowed. If a child needs the outer item’s value, the outer one has to be bound before the inner Repeat starts.',
  },
  {
    q: 'Why does a block name its slots in its spec, rather than an editor guessing from its template?',
    a: 'The spec is the one place a renderer, an editor and validation all read. Naming slots there lets a kit’s design decide what goes where (and what each slot takes), without anyone reading the Vue code.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      A feed’s briefing has three stories today and eleven tomorrow. Writing a card per story into the widget would mean a
      new widget every morning. And a card with a kicker on top and a time at the foot needs its children in
      <em>places</em>, not just in a row.
    </p>
  </Callout>

  <p>
    So a <strong>Repeat</strong> block binds <code>items</code> to a list and draws its children once per item. Each copy
    reads that item as <code>item</code>, and where it sits as <code>repeat</code> (<code>repeat.number</code>,
    <code>repeat.last</code>). And a container can name <strong>slots</strong>: a child says which one it goes in with
    <code>"slot": "footer"</code>.
  </p>
  <CodeBlock :code="example" lang="json" file="a Repeat" :numbers="false" />

  <h2>Build it</h2>

  <Step :n="1" title="The names a widget keeps for itself">
    <p>
      <code>item</code> and <code>repeat</code> aren’t sources: the renderer gives them. The validator will need the same
      names next chapter, and <code>createKit</code> needs them now, so they live in one file with no Vue in it,
      <code>scope.ts</code>. <code>repeatPosition</code> works out the <code>repeat.*</code> values for one item:
    </p>
    <CodeBlock :code="scope" file="packages/core/src/scope.ts" />
    <p><code>createKit</code> kept its own list of reserved names until now. It takes this one instead, so <code>repeat</code> is refused too:</p>
    <CodeBlock :code="createKitHead" file="packages/core/src/kit/createKit.ts" :added="[2]" />
  </Step>

  <Step :n="2" title="A block that repeats">
    <p>
      The Repeat block draws one scoped slot per item, handing it the <code>item</code>, its <code>index</code> and how
      many are shown (<code>count</code>). A <code>limit</code> over 0 cuts the list short. Its spec says
      <code>repeats: true</code>: that’s what tells the renderer to draw its children per item, not once.
    </p>
    <CodeBlock :code="repeatBlock" lang="vue" file="packages/core/src/blocks/builtin/Repeat.vue" />
    <p>
      <code>items</code> takes only a binding to a list (<code>accepts: ['list']</code>): a Repeat over words written in
      the widget makes no sense. Its value comes in as the list itself, so its Vue prop takes any type, <code>null</code>.
    </p>
  </Step>

  <Step :n="3" title="Read locals first">
    <p>
      <strong>Locals</strong> are values a node reads before the kit’s sources. A path whose source is a local reads
      from it; any other reads the kit’s source, as before:
    </p>
    <CodeBlock :code="readValue" file="packages/core/src/render/renderer.ts (readValue)" :added="[1, 2, 4]" />
    <p>An action inside a Repeat needs its own item too (“open <em>this</em> story”), so <code>run</code> and <code>clickHandler</code> take the locals and read through them:</p>
    <CodeBlock :code="runLocals" file="packages/core/src/render/renderer.ts (run, clickHandler)" :added="[1, 3, 4, 9, 15]" />
    <Callout kind="tip">
      <p>
        <code>Object.hasOwn(locals, id)</code>, not <code>locals[id] !== undefined</code>: an item can be
        <code>0</code>, <code>""</code> or <code>null</code> and still be the item. And <code>id in locals</code> would
        find <code>toString</code> on any object: <code>hasOwn</code> looks only at the object’s own keys.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="Draw the children once per item">
    <p>
      Every <code>WidgetNode</code> now takes its <code>locals</code>, reads through them, and hands them to its
      children. A repeating block’s default slot is a scoped one: for each item, its children are drawn with the locals
      they were given plus this <code>item</code> and its <code>repeat</code>:
    </p>
    <CodeBlock :code="nodeScript" file="packages/core/src/render/WidgetNode.vue (script)" :added="[1, 4, 5, 6, 7, 9, 12, 14, 16, 18, 19]" />
    <CodeBlock :code="nodeTemplate" lang="vue" file="packages/core/src/render/WidgetNode.vue (template)" :added="[3, 4, 5, 6, 7, 8]" />
    <p>
      The root starts with no locals. <code>Widget</code> passes one frozen empty object, made once, so every draw hands
      the root the same value:
    </p>
    <CodeBlock :code="widgetRoot" lang="vue" file="packages/core/src/render/Widget.vue" :added="[1, 2, 9]" />
    <p>
      <code>Widget</code> also hands <code>matchVariant</code> <code>(path) =&gt; renderer.readValue(path)</code> now,
      not <code>readValue</code> itself, so a variant’s rule reads with no locals, as the root does.
    </p>
    <Callout kind="why">
      <p>
        <code>{ ...locals, item, repeat }</code> spreads the parent’s locals, then puts this Repeat’s over them. So a
        Repeat inside a Repeat shadows the outer <code>item</code>: a child only ever reads the
        <strong>innermost</strong> item. That keeps a path’s meaning plain (<code>item</code> is always “the thing this
        list is of”), and it’s how a tag list inside each story works:
      </p>
      <CodeBlock :code="nested" lang="json" file="a Repeat in a Repeat" :numbers="false" />
    </Callout>
  </Step>

  <Step :n="5" title="Slots: places for children">
    <p>
      A container says what places it has in its spec, <code>slots</code>, each with what it takes. A child names its
      slot, or goes in the default one. <code>definitions/slots.ts</code> answers the questions about that, with no Vue:
    </p>
    <CodeBlock :code="slots" file="packages/core/src/definitions/slots.ts" />
    <p>
      <code>slotOf</code> is where a child goes; <code>slotNames</code> are the names a child may give (an editor offers
      them); <code>slotAccepts</code> says whether a slot takes a block type (an editor and validation both ask). The
      Card is the first block with named slots:
    </p>
    <CodeBlock :code="card" lang="vue" file="packages/core/src/blocks/builtin/Card.vue (without its style)" />
    <CodeBlock :code="builtinIndex" file="packages/core/src/blocks/builtin/index.ts" :added="[2, 3, 10, 11]" />
    <p>
      <code>WidgetNode</code> groups a container’s children by slot, and draws each group into its slot with a dynamic
      slot name. A repeating block gets none: its children are its item’s, drawn above.
    </p>
    <CodeBlock :code="slotted" file="packages/core/src/render/WidgetNode.vue (script)" :added="[1, 3, 4, 5, 6, 7, 8, 9]" />
    <CodeBlock :code="slottedTemplate" lang="vue" file="packages/core/src/render/WidgetNode.vue (template)" :added="[4, 5, 6]" />
    <p>An editor offers slots and checks what goes in them, so the two questions it asks are exported for it:</p>
    <CodeBlock :code="editing" file="packages/core/src/editing.ts" :added="[1]" />
    <Callout kind="why">
      <p>
        A child names its slot (<code>"slot": "footer"</code>), rather than the Card holding <code>header</code> and
        <code>footer</code> lists. So the tree stays one list of <code>children</code>: every walk over it (drawing,
        validating, a variant’s <code>order</code>, an editor’s drag) works the same for a Card as for a Stack.
      </p>
    </Callout>
  </Step>

  <TryIt
    :milestone="7"
    :kit="c07Kit"
    :definition="c07List"
    :data="c07Briefing"
    title="Try it: a briefing, repeated"
    hint="Add a story to the data, set the Repeat’s limit to 2, or move “ago” into the header slot."
  />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="7" />
  <SolutionPeek
    :milestone="7"
    :files="[
      'packages/core/src/scope.ts',
      'packages/core/src/blocks/builtin/Repeat.vue',
      'packages/core/src/blocks/builtin/Card.vue',
      'packages/core/src/blocks/builtin/index.ts',
      'packages/core/src/definitions/slots.ts',
      'packages/core/src/kit/createKit.ts',
      'packages/core/src/render/renderer.ts',
      'packages/core/src/render/WidgetNode.vue',
      'packages/core/src/render/Widget.vue',
      'packages/core/src/editing.ts',
    ]"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
