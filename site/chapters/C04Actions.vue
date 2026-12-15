<script setup>
import Callout from '../components/Callout.vue'
import CheckYourself from '../components/CheckYourself.vue'
import CodeBlock from '../components/CodeBlock.vue'
import CompareReal from '../components/CompareReal.vue'
import FileTree from '../components/FileTree.vue'
import FinishLine from '../components/FinishLine.vue'
import SolutionPeek from '../components/SolutionPeek.vue'
import Step from '../components/Step.vue'
import YourTurn from '../components/YourTurn.vue'
import C04GuardPreview from './parts/C04GuardPreview.vue'

const onClick = `{
  "id": "save",
  "type": "Button",
  "props": { "label": "Save" },
  "on": { "click": { "action": "actions.save", "arg": "story.id" } }
}`

const appSide = `// In the app: what a tap can do is a source's fields, of type action.
const actionsSource = defineSource({
  id: 'actions',
  fields: { open: { type: 'action' }, save: { type: 'action' } },
  setup: ({ data }) => ({
    open: () => router.push(\`/story/\${data.value.id}\`),
    save: (id) => savedStories.toggle(id),
  }),
})`

const button = `<script lang="ts">
/** What a Button is to the renderer: words to tap, pressed while \`active\` (saved, followed). */
export const spec = {
  type: 'Button',
  clickable: true,
  props: {
    label: { type: 'string', default: 'Button', accepts: ['string', 'number'] },
    active: { type: 'boolean', default: false, accepts: ['boolean'] },
  },
}
<\/script>

<script setup lang="ts">
defineProps({ label: { type: [String, Number], default: '' }, active: { type: Boolean, default: false } })
<\/script>

<template>
  <button type="button" class="w-button" :class="{ 'is-active': active }" :aria-pressed="active">{{ label }}</button>
</template>`

const blocksIndex = `import Button, { spec as buttonSpec } from './Button.vue'
import Stack, { spec as stackSpec } from './Stack.vue'
import Text, { spec as textSpec } from './Text.vue'

/** The blocks every widget can use, by type: each block's spec, with the component that draws it. */
export const builtinBlocks = {
  Button: { ...buttonSpec, component: Button },
  Stack: { ...stackSpec, component: Stack },
  Text: { ...textSpec, component: Text },
}`

const parse = `/** An \`on\` binding as \`{ action, arg }\`: a path alone (\`"actions.open"\`) is an action with no argument. */
export function parseAction(binding) {
  return typeof binding === 'string' ? { action: binding } : binding
}`

const editing = `// What an editor uses beside what an app does (\`@curlytail/core/editing\`).
export { parseAction, parsePath, readPath } from './definitions/paths'`

const kit = `/**
 * Everything an app lets its widgets use: its \`sources\` (what bindings read), its own \`blocks\` beside the built-in
 * ones, and two hooks: \`guard\`, asked before every action (false, or a promise of false, stops it), and \`track\`, told
 * of each. A kit is a value, not a registry: two can share a page. Throws a sentence for a source or block that's wrong.
 */
export const createKit = ({ id, sources, blocks, guard, track } = {}) => ({
  id,
  sources: sourcesFrom(sources),
  blocks: blocksFrom(blocks),
  guard,
  track,
})`

const appKit = `const kit = createKit({
  sources: [storySource, actionsSource],
  // Members' stories open for subscribers only. Everything else goes through.
  guard: ({ action, data }) => action !== 'actions.open' || !data.premium || reader.isSubscriber,
  track: (event) => analytics.send(event),
})`

const runStep1 = `import { effectScope, inject, onScopeDispose, provide } from 'vue'
import { parseAction, parsePath, readPath } from '../definitions/paths'
import { sourcesIn } from '../kit/sources'

export function createRenderer({ kit, data, index, context, widget }) {
  // … the scope, the sources and readValue, as in chapter 3

  function run(node, binding) {
    const { action, arg } = parseAction(binding)
    const fn = readValue(action)
    const value = arg ? readValue(arg) : undefined
    // No argument means none at all: passing the DOM event would land in parameters like \`open(item?)\`.
    const callAction = () => (typeof fn === 'function' ? (arg ? fn(value) : fn()) : undefined)
    callAction()
  }`

const runStep2 = `  /**
   * Runs one of a node's actions (\`binding\`, \`"actions.open"\` or \`{ action, arg }\`): past the kit's guard, which may
   * stop it (false) or hold it until it answers (a promise), and heard by its track. Answers the guard's verdict.
   */
  function run(node, binding) {
    const { action, arg } = parseAction(binding)
    const fn = readValue(action)
    const value = arg ? readValue(arg) : undefined
    // No argument means none at all: passing the DOM event would land in parameters like \`open(item?)\`.
    const callAction = () => (typeof fn === 'function' ? (arg ? fn(value) : fn()) : undefined)
    const guarded = { action, arg: value, node: node.id, data: data.value, index: index.value, context: context() }
    const verdict = kit().guard?.(guarded)
    const settle = (ok) => {
      kit().track?.({ type: 'action', widget: widget(), ...guarded, blocked: !ok })
      if (ok) callAction()
    }
    if (verdict instanceof Promise) void verdict.then((ok) => settle(ok !== false))
    else settle(verdict !== false)
    return verdict
  }`

const click = `  /** A node's click handler, when its \`on\` has a click: undefined when it hasn't. */
  function clickHandler(node) {
    const binding = node.on?.click
    if (!binding) return undefined
    return (event) => {
      // A handled click belongs to this node, not to a clickable one around it (the Save button inside a tappable card).
      event.stopPropagation()
      run(node, binding)
    }
  }

  return { kit, readValue, run, clickHandler }
}`

const node = `const { kit, readValue, clickHandler } = useRenderer()

// … spec and values, as before

const onClick = computed(() => clickHandler(props.node))
<\/script>

<template>
  <component :is="spec.component" v-if="spec" v-bind="values" :data-node-id="node.id" :class="{ 'is-clickable': onClick }" :onClick="onClick">
    <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" />
  </component>
</template>`

const widget = `provideRenderer(
  createRenderer({
    kit: () => kit.value,
    data: toRef(() => props.data),
    index: toRef(() => props.index),
    context: () => props.context ?? injectedContext,
    widget: () => props.definition.id,
  }),
)`

const files = [
  { path: 'packages/core/src/blocks/builtin/Button.vue', change: 'new' },
  { path: 'packages/core/src/blocks/builtin/index.ts', change: 'edit', note: 'Button' },
  { path: 'packages/core/src/definitions/paths.ts', change: 'edit', note: 'parseAction' },
  { path: 'packages/core/src/editing.ts', change: 'edit', note: 'export parseAction' },
  { path: 'packages/core/src/kit/createKit.ts', change: 'edit', note: 'guard, track' },
  { path: 'packages/core/src/render/renderer.ts', change: 'edit', note: 'run, clickHandler' },
  { path: 'packages/core/src/render/WidgetNode.vue', change: 'edit', note: 'onClick' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'the widget’s id' },
]

const tasks = [
  { id: 'actions-button', text: 'Write <code>blocks/builtin/Button.vue</code>, its <code>spec</code> <code>clickable</code>, and add it to <code>builtinBlocks</code>.' },
  { id: 'actions-parse', text: 'Write <code>parseAction</code> in <code>definitions/paths.ts</code>, and export it from <code>editing.ts</code>.' },
  { id: 'actions-kit', text: 'Give <code>createKit</code> its <code>guard</code> and <code>track</code>, kept on the kit as they’re given.' },
  {
    id: 'actions-run',
    text: 'Write <code>run</code> in <code>render/renderer.ts</code>: the action and its argument read as paths, then the guard, then the track, then the action.',
    hint: 'Settle both answers in one function, <code>settle(ok)</code>, and call it at once or when the promise comes back. A guard that answers nothing (<code>undefined</code>) lets the action through: only <code>false</code> stops it.',
  },
  { id: 'actions-click', text: 'Write <code>clickHandler</code>, use it in <code>WidgetNode</code> as <code>:onClick</code>, give the renderer the widget’s id, and run <code>npm run check 4</code>.' },
]

const compare = [
  {
    path: 'render/renderer.js',
    adds: [
      '<code>run</code> takes <code>locals</code>, so a Button inside a Repeat can read <code>item.id</code> as its argument (chapter 7).',
      'A block’s own events (<code>eventHandlers</code>, a web component’s <code>vote</code>), each run as a click is, with what the event carries as the argument when the binding names none.',
      'A <code>Link</code>’s tap still goes to its address unless the guard says no or has to think: why <code>run</code> answers the verdict.',
    ],
  },
  {
    path: 'kit/createKit.js',
    adds: [
      'A <code>guard</code> or <code>track</code> that isn’t a function throws a sentence as the kit is made, not on the first tap.',
      'More hooks beside them: <code>fetch</code> for what a widget loads, and <code>srcsetFor</code> for pictures.',
    ],
  },
  {
    path: 'render/Widget.vue',
    adds: [
      'The track hears more than taps: a <code>view</code> once a widget is half on screen, and an <code>error</code> when one fails to draw.',
    ],
  },
  {
    path: 'blocks/builtin/Button.vue',
    adds: [
      'Solid, outline and ghost looks, an <code>activeLabel</code> (“Following”), and icons drawn by the kit’s Icon block.',
      'Its colours and sizes read from tokens, never hard-coded (chapter 9).',
    ],
  },
]

const questions = [
  {
    q: 'Why does a binding with no <code>arg</code> call the action with nothing, rather than with the click event?',
    a: 'The action is the app’s code, written for the app’s values: <code>open(story)</code>, <code>save(id)</code>. A MouseEvent landing in that first parameter would be read as a story or an id. With no <code>arg</code>, <code>fn()</code> is called, and the action decides what “nothing” means.',
  },
  {
    q: 'Why is the paywall a guard on the kit, and not a check inside each action?',
    a: 'Every tap in every widget goes through <code>run</code>, so one function on the kit sees them all. A check inside each action is one more thing every new action must remember, and the one that forgets is a free story.',
  },
  {
    q: 'Why does the track hear blocked actions too?',
    a: 'A tap the guard stopped is still a tap: how many readers hit the paywall, and on which widget, is exactly what an app wants to count. <code>blocked</code> says which it was.',
  },
  {
    q: 'What would go wrong without <code>stopPropagation</code>?',
    a: 'A Save button inside a tappable card would save the story and then open it: the click would bubble up to the card’s own handler. The node that handled it keeps it.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      A card needs buttons: Read, Save, Follow. What they do is the app’s code (its router, its saved list), but the card is
      JSON. And some taps mustn’t go through: a members’ story opened by a reader who hasn’t subscribed. If every button
      checks that for itself, the one that forgets gives the story away.
    </p>
  </Callout>

  <p>
    So a node says what a tap does in its <code>on</code>: <code>click</code> names an <strong>action</strong> by a value
    path, as a binding names a value. Actions are what the app’s sources give, fields of type <code>action</code>. Every
    tap in every widget runs through one function, which asks the kit’s <strong>guard</strong> first and tells its
    <strong>track</strong> after: the paywall and the analytics, each in one place.
  </p>
  <CodeBlock :code="onClick" lang="json" file="a node that does something" :numbers="false" />
  <CodeBlock :code="appSide" file="the app’s own code" />

  <h2>Build it</h2>

  <Step :n="1" title="A block to tap">
    <p>
      A Button is words to tap, pressed while <code>active</code> (a story saved, a topic followed). It draws a real
      <code>&lt;button&gt;</code>, so a keyboard and a screen reader can use it, with <code>aria-pressed</code> saying whether
      it’s on:
    </p>
    <CodeBlock :code="button" lang="vue" file="packages/core/src/blocks/builtin/Button.vue (its style is in the solution)" />
    <p>
      Two new things in its spec. <code>clickable: true</code> says a tap on this block means something; chapter 8’s
      validation uses it to say a block that isn’t can’t take an <code>on.click</code>. Each prop’s
      <code>accepts</code> lists the types of value it can be bound to, for the same checks. Nothing reads either yet.
    </p>
    <CodeBlock :code="blocksIndex" file="packages/core/src/blocks/builtin/index.ts" :added="[1, 7]" />
  </Step>

  <Step :n="2" title="Read an on binding">
    <p>
      A binding is either a path alone, <code>"actions.open"</code>, or <code>{ action, arg }</code>, where
      <code>arg</code> is a path too, read when the tap happens. <code>parseAction</code> makes both one shape, so nothing
      after it asks which it was given:
    </p>
    <CodeBlock :code="parse" file="packages/core/src/definitions/paths.ts (at the end)" />
    <p>An editor lists a node’s actions, so it’s exported for editors:</p>
    <CodeBlock :code="editing" file="packages/core/src/editing.ts" :added="[2]" />
    <Callout kind="why">
      <p>
        Not <code>"actions.save(story.id)"</code>, a call written as a string: that needs a parser, and a typo in it is a
        parsing error. An object is JSON’s own structure, checked as any other, and <code>arg</code> stays a path read now,
        never a value frozen into the widget when it was written.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="Two hooks on the kit">
    <p>
      The <code>guard</code> is asked before every action, with what’s about to run; answering <code>false</code>, or a
      promise of <code>false</code>, stops it. The <code>track</code> is told of every action, run or stopped. Both are
      the app’s, so they go on its kit:
    </p>
    <CodeBlock :code="kit" file="packages/core/src/kit/createKit.ts (at the end)" :added="[2, 3, 4, 6, 10, 11]" />
    <CodeBlock :code="appKit" file="in an app" />
  </Step>

  <Step :n="4" title="Run an action">
    <p>
      The renderer runs a node’s actions. It reads the action through the kit’s sources, exactly as it reads a value, and
      reads the argument’s path, if there is one. The renderer takes the widget’s id now too, <code>widget</code>, for the
      track in the next step:
    </p>
    <CodeBlock :code="runStep1" file="packages/core/src/render/renderer.ts" :added="[2, 5, 8, 9, 10, 11, 12, 13, 14, 15]" />
    <p>
      Look at <code>callAction</code>. With an <code>arg</code>, the action gets its value. Without one it gets
      <strong>nothing at all</strong>: <code>fn()</code>, never <code>fn(undefined)</code>, and never the click event. And
      an action path that reads no function does nothing, rather than throwing: the widget may be newer than the app.
    </p>
    <Callout kind="why">
      <p>
        An action is the app’s code, written for the app’s values: <code>open(story)</code>, <code>save(id)</code>. Handing
        it the DOM event would put a MouseEvent where it expects a story. Calling it with nothing leaves “which story?” to
        the action, which knows its own (<code>open</code> above opens the card’s).
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="The guard first, the track after">
    <p>
      Now <code>run</code> asks first. What the guard is given, <code>guarded</code>, says everything about the tap: the
      action’s path, the argument’s value, the node, and the widget’s data, index and context. Then one function,
      <code>settle</code>, tells the track and runs the action if it may:
    </p>
    <CodeBlock :code="runStep2" file="packages/core/src/render/renderer.ts (run)" :added="[1, 2, 3, 4, 11, 12, 13, 14, 15, 16, 17, 18, 19]" />
    <p>
      The guard can answer at once (<code>true</code>, <code>false</code>, or nothing at all, which lets it through), or
      with a promise, when it has to ask a server or open a sheet. Both answers end in the same <code>settle</code>, so a
      slow guard and a quick one do the same thing in the same order. Only <code>false</code> stops an action: a guard
      that only cares about <code>actions.open</code> can ignore everything else and return nothing.
    </p>
    <Callout kind="why">
      <p>
        One gate for every tap. The paywall is a few lines on the kit, and it sees every action every widget will ever
        have, including ones an editor adds after the app ships. The track is the same: analytics in one place, and it
        hears <code>blocked: true</code> too, because a tap the paywall stopped is worth counting.
      </p>
    </Callout>
    <Callout kind="warn">
      <p>
        The guard keeps the app honest, not the server. A members’ story must still be refused by whatever serves it: the
        guard decides what a tap does, not who may read what.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="A click, kept by the node that handled it">
    <p>
      <code>clickHandler</code> gives a node its handler, or <code>undefined</code> when it has no <code>on.click</code>.
      The handler stops the click going further before it runs the action:
    </p>
    <CodeBlock :code="click" file="packages/core/src/render/renderer.ts (the end)" />
    <p>
      A card can be tappable and hold a Save button. Without <code>stopPropagation</code>, a tap on Save would bubble up to
      the card, and save the story and then open it. The node that handled the click keeps it.
    </p>
    <p>
      <code>WidgetNode</code> passes the handler as <code>onClick</code>. Vue treats a prop named <code>onClick</code> as a
      listener, and since blocks don’t declare it, it falls through to the block’s own element: the
      <code>&lt;button&gt;</code>, the Stack’s <code>&lt;div&gt;</code>. Given <code>undefined</code>, there’s no listener at
      all. <code>is-clickable</code> lets a style show a pointer:
    </p>
    <CodeBlock :code="node" lang="vue" file="packages/core/src/render/WidgetNode.vue" :added="[1, 5, 9]" />
    <p>And <code>Widget</code> gives the renderer its id, which the track reports as <code>widget</code>:</p>
    <CodeBlock :code="widget" file="packages/core/src/render/Widget.vue (script)" :added="[7]" />
    <Callout kind="tip">
      <p>
        A Stack takes a tap here because nothing checks yet. From chapter 7 a tappable card is a <code>Card</code>, a block
        whose spec says <code>clickable</code>, and chapter 8’s validation points out a tap on a block that isn’t.
      </p>
    </Callout>
  </Step>

  <C04GuardPreview />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="4" />
  <SolutionPeek
    :milestone="4"
    :files="[
      'packages/core/src/blocks/builtin/Button.vue',
      'packages/core/src/blocks/builtin/index.ts',
      'packages/core/src/definitions/paths.ts',
      'packages/core/src/editing.ts',
      'packages/core/src/kit/createKit.ts',
      'packages/core/src/render/renderer.ts',
      'packages/core/src/render/WidgetNode.vue',
      'packages/core/src/render/Widget.vue',
    ]"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
