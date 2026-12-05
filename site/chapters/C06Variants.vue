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
import C06WidthPreview from './parts/C06WidthPreview.vue'

const example = `{
  "id": "story-card",
  "root": { "id": "card", "type": "Stack", "children": [ …image, section, title, summary… ] },
  "variants": [
    {
      "id": "narrow",
      "when": { "size": ["narrow"] },
      "overrides": {
        "image": { "hidden": true },
        "summary": { "hidden": true }
      }
    },
    {
      "id": "breaking",
      "when": { "if": "story.isBreaking" },
      "overrides": {
        "section": { "props": { "label": "Breaking" }, "bind": { "label": null } },
        "card": { "order": ["title", "image"] }
      }
    }
  ]
}`

const find = `import { hasTest, ifHolds } from './match.js'

/** What a widget draws when no variant applies: its definition as it's written. */
export const BASE_VARIANT = 'base'

/** The variant with that id, or nothing (for \`base\`, or one the definition hasn't got). */
export function findVariant(definition, id) {
  return id && id !== BASE_VARIANT ? definition.variants?.find((v) => v.id === id) : undefined
}`

const helpers = `/** A record with \`over\`'s entries over \`base\`'s, where \`null\` takes the base's away. Undefined when nothing's left. */
function mergeNullable(base, over) {
  if (!over) return base
  const merged = { ...base }
  for (const [key, value] of Object.entries(over)) {
    if (value === null) delete merged[key]
    else merged[key] = value
  }
  return Object.keys(merged).length ? merged : undefined
}

/** \`children\` in the order \`order\` names them, any it doesn't name after, as they were. */
function sortChildren(children, order) {
  if (!order?.length) return children
  const rank = new Map(order.map((id, i) => [id, i]))
  return [...children].sort((a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length))
}`

const apply = `/** Always a copy: \`applyVariant\` replaces \`children\` on the result, which must never reach the base. */
function applyOverride(node, override) {
  const next = { ...node }
  if (!override) return next
  if (override.props) next.props = mergeNullable(node.props, override.props)
  if (override.bind) next.bind = mergeNullable(node.bind, override.bind)
  for (const key of ['props', 'bind']) if (!next[key]) delete next[key]
  return next
}

/**
 * The definition with a variant applied: each of its \`overrides\`, by node id, over that node (\`props\` and \`bind\`, a
 * \`null\` taking an entry away; \`hidden\`; \`order\`, its children's ids), and its \`vars\` over the definition's. The
 * definition itself when the variant is \`base\` or one it hasn't got; never changed. The root is never hidden: showing
 * nothing is the app's call.
 */
export function applyVariant(definition, id) {
  const variant = findVariant(definition, id)
  if (!variant) return definition
  const overrides = variant.overrides ?? {}

  const visit = (node) => {
    const override = overrides[node.id]
    if (override?.hidden && node.id !== definition.root.id) return null
    const next = applyOverride(node, override)
    if (node.children)
      next.children = sortChildren(node.children, override?.order)
        .map(visit)
        .filter(Boolean)
    return next
  }

  const { variants: _, ...rest } = definition
  return { ...rest, vars: { ...definition.vars, ...variant.vars }, root: visit(definition.root) }
}`

const sizes = `/**
 * A widget's sizes, by the width it's drawn at (its own, never the screen's), widest first, each from the width it
 * starts at.
 */
const WIDGET_SIZES = [
  ['wide', 500],
  ['medium', 300],
  ['narrow', 0],
]

/** A variant's \`size\` rule's names, each with the widths it covers: \`max\` is null for the last. */
export const SIZES = WIDGET_SIZES.map(([size, min], i) => ({ size, min, max: i ? WIDGET_SIZES[i - 1][1] - 1 : null })).reverse()

/** The size a width is: narrow under 300, medium under 500, wide from there. */
export function widthToSize(width) {
  return WIDGET_SIZES.find(([, min]) => width >= min)[0]
}`

const sizesOut = `[
  { size: 'narrow', min: 0, max: 299 },
  { size: 'medium', min: 300, max: 499 },
  { size: 'wide', min: 500, max: null },
]`

const rules = `/**
 * Whether a variant's rule (\`when\`) holds: every check it makes, and at least one. \`ctx\` is the widget's \`width\` and
 * \`readValue\` for its bindings, as an \`if\` reads them.
 */
export function ruleMatches(rule, ctx) {
  if (!rule) return false
  const checks = []
  if (hasTest(rule.if)) checks.push(ifHolds(rule.if, ctx.readValue))
  if (rule.size?.length) checks.push(ctx.width != null && rule.size.includes(widthToSize(ctx.width)))
  if (rule.minWidth != null) checks.push(ctx.width != null && ctx.width >= rule.minWidth)
  if (rule.maxWidth != null) checks.push(ctx.width != null && ctx.width <= rule.maxWidth)
  return checks.length > 0 && checks.every(Boolean)
}

/** The id of the first variant whose rule holds, or undefined when none does. */
export function matchVariant(definition, ctx) {
  return definition.variants?.find((variant) => ruleMatches(variant.when, ctx))?.id
}`

const width = `import { onMounted, onScopeDispose, ref, watch } from 'vue'

/**
 * An element's width, kept as it resizes: what a widget's variant rules read. \`element\` is a ref; \`initial\` the width
 * until it's measured (undefined: none yet, so no width rule holds). Measured from when it's mounted, and followed
 * after: a widget's root, drawn only once it has a definition, is measured from when it's there.
 */
export function useWidth(element, initial) {
  const width = ref(initial)
  let observer
  let observed
  function follow(target) {
    if (target === observed) return
    observer?.disconnect()
    observer = undefined
    observed = target
    if (target?.nodeType !== 1 || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(([entry]) => (width.value = entry.contentRect.width))
    observer.observe(target)
  }
  onMounted(() => follow(element.value))
  watch(element, follow, { flush: 'post' })
  onScopeDispose(() => observer?.disconnect())
  return width
}`

const widgetTop = `import { computed, ref, toRef, watch } from 'vue'
import WidgetNode from './WidgetNode.vue'
import { createRenderer, provideRenderer } from './renderer.js'
import { useWidth } from './useWidth.js'
import { injectContext, injectKit } from '../kit/provide.js'
import { matchDefinition } from '../definitions/match.js'
import { applyVariant, BASE_VARIANT, findVariant, matchVariant } from '../definitions/variants.js'

const props = defineProps({
  // … kit, definition, definitions, data, index and context, as before
  /** Pins a variant by id, or \`'base'\`. Omit it, or name one the widget hasn't got, to pick by the variants' rules. */
  variant: { type: String, default: undefined },
})

/** \`variant\`: the variant being drawn, \`'base'\` when none applies. */
const emit = defineEmits(['variant'])`

const widgetBottom = `const renderer = createRenderer({
  kit: () => kit.value,
  data: toRef(() => props.data),
  index: toRef(() => props.index),
  context: () => props.context ?? injectedContext,
  widget: () => definition.value?.id,
})
provideRenderer(renderer)

const root = ref()
const width = useWidth(root)

const active = computed(() => {
  const def = definition.value
  if (!def || props.variant === BASE_VARIANT) return BASE_VARIANT
  if (findVariant(def, props.variant)) return props.variant
  return matchVariant(def, { width: width.value, readValue: renderer.readValue }) ?? BASE_VARIANT
})
watch(active, (id) => emit('variant', id), { immediate: true })

const resolved = computed(() => definition.value && applyVariant(definition.value, active.value))
<\/script>

<template>
  <div v-if="resolved" ref="root" class="w-root" :data-widget="resolved.id" :data-variant="active">
    <WidgetNode :node="resolved.root" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>`

const editing = `// What an editor uses beside what an app does (\`@curlytail/core/editing\`).
export { parseAction, parsePath, readPath } from './definitions/paths.js'
export { CONDITION_OPS, hasTest, matchDefinition, takesList } from './definitions/match.js'
export { SIZES, widthToSize } from './definitions/variants.js'`

const pinning = `<!-- A sidebar that always wants the compact look, whatever its width. -->
<Widget :kit="kit" :definition="storyCard" :data="story" variant="narrow" />

<!-- Told which one it drew: for the track, or an editor's "showing: wide". -->
<Widget :kit="kit" :definition="storyCard" :data="story" @variant="(id) => (drawn = id)" />`

const files = [
  { path: 'packages/core/src/definitions/variants.js', change: 'new' },
  { path: 'packages/core/src/render/useWidth.js', change: 'new' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'variant, active, resolved' },
  { path: 'packages/core/src/editing.js', change: 'edit', note: 'export SIZES, widthToSize' },
]

const tasks = [
  { id: 'variants-find', text: 'Write <code>definitions/variants.js</code>: <code>BASE_VARIANT</code> and <code>findVariant</code>.' },
  {
    id: 'variants-apply',
    text: 'Write <code>mergeNullable</code>, <code>sortChildren</code>, <code>applyOverride</code> and <code>applyVariant</code>: overrides by node id, on a copy, never the base.',
    hint: 'Copy each node you visit (<code>{ ...node }</code>), and give the copy a new <code>children</code> array. Sorting <code>node.children</code> in place would reorder the base.',
  },
  { id: 'variants-sizes', text: 'Write <code>WIDGET_SIZES</code>, <code>SIZES</code> and <code>widthToSize</code>, and export the last two from <code>editing.js</code>.' },
  { id: 'variants-rules', text: 'Write <code>ruleMatches</code> and <code>matchVariant</code>: every check a rule makes, at least one, and the first variant whose rule holds.' },
  { id: 'variants-width', text: 'Write <code>render/useWidth.js</code>: a <code>ResizeObserver</code> on an element that may not be there yet.' },
  { id: 'variants-widget', text: 'Give <code>Widget</code> its <code>variant</code> prop and event, and draw the resolved definition. Run <code>npm run check 6</code>.' },
]

const compare = [
  {
    path: 'definitions/variants.js',
    adds: [
      '<strong>Groups</strong>: the first matching variant in each group applies, and groups combine, so breaking news and a wide card both apply at once. A widget reports them as ids separated by spaces.',
      'A <code>scheme</code> rule (light or dark), for chapter 9’s themes.',
      'Overrides reach a node’s <code>on</code>, <code>style</code>, states and <code>if</code>, not just its props and bindings.',
    ],
  },
  {
    path: 'render/Widget.vue',
    adds: [
      'A pin can name several variants (one a group), and the rules read the scheme as well as the width.',
      'The track hears a <code>view</code> once the widget is half on screen, with the variant it drew.',
    ],
  },
  {
    path: 'render/useWidth.js',
    adds: ['The element can be a function as well as a ref: a component use and a layout measure themselves with it too.'],
  },
  {
    path: 'definitions/validate/variants.js',
    adds: [
      'An override of a node that doesn’t exist, an <code>order</code> naming one that isn’t a child, a size that isn’t one: each said in a sentence (chapter 8).',
      'Each variant’s tree checked as the base is, reporting only what’s new to it.',
    ],
  },
]

const questions = [
  {
    q: 'Why is a variant a set of changes by node id, and not a second copy of the widget?',
    a: 'A copy drifts. Fix a typo in the base and the copy keeps it; add a badge and the copy hasn’t got it. Overrides say only what differs, so everything else follows the base, and an editor selects the same node in every variant.',
  },
  {
    q: 'A narrow card wants a “Read more” link the base hasn’t got. Where does the link go?',
    a: 'In the base, hidden by every variant that doesn’t want it (or shown with an <code>if</code>). Structure belongs to the base: a variant can change, hide and reorder nodes, never add them, so there is one tree with one set of ids to edit and check.',
  },
  {
    q: 'Why does a size rule read the widget’s own width, not the screen’s?',
    a: 'The same card is full-width on a phone and one of three columns on a tablet. By the screen, the tablet’s narrow column would get the wide look. Measured on itself, each card picks for the room it actually has.',
  },
  {
    q: 'What would break if <code>applyVariant</code> sorted <code>node.children</code> in place?',
    a: 'Every card in the feed shares one definition. The first narrow card would reorder the base for all of them, and the JSON an editor saves would no longer be what was written.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      The story card is good at phone width. In a tablet’s three-column grid it’s cramped; full-width on a desktop, it’s a
      stretched banner. Breaking news wants its title above the picture. Making each its own widget means four cards to
      keep in step: fix a typo in one and the other three keep it.
    </p>
  </Callout>

  <p>
    So a widget has <strong>variants</strong>: named sets of changes to its own tree, each picked by a rule. A variant
    doesn’t copy the card; it says what differs, by node id. <code>when</code> says when it applies (the width the widget
    is drawn at, or a test on its data, as chapter 5’s <code>if</code>), and the first variant whose rule holds is drawn:
  </p>
  <CodeBlock :code="example" lang="json" file="story-card.json" />

  <h2>Build it</h2>

  <Step :n="1" title="The base, and finding a variant">
    <p>
      With no variant, a widget draws its definition as it’s written: that’s the <strong>base</strong>, and
      <code>base</code> is the name for it, so an app can ask for it. <code>findVariant</code> finds a variant by id, and
      finds nothing for <code>base</code> or an id the widget hasn’t got:
    </p>
    <CodeBlock :code="find" file="packages/core/src/definitions/variants.js" />
  </Step>

  <Step :n="2" title="Two small helpers">
    <p>
      An override’s <code>props</code> and <code>bind</code> go over the node’s own, and <code>null</code> takes one away:
      <code>"bind": { "label": null }</code> stops reading a path, so the node’s own <code>label</code> shows.
      <code>order</code> lists children’s ids, first to last; any it doesn’t name keep their places after:
    </p>
    <CodeBlock :code="helpers" file="packages/core/src/definitions/variants.js (next)" />
  </Step>

  <Step :n="3" title="Apply a variant, on a copy">
    <p>
      <code>applyVariant</code> walks the tree. Each node gets its override, if it has one: a hidden node is left out,
      its children sorted, and every node it returns is a new object. The root is never hidden; showing nothing is the
      app’s call, not a variant’s. A variant’s <code>vars</code> go over the definition’s too (chapter 9’s tokens):
    </p>
    <CodeBlock :code="apply" file="packages/core/src/definitions/variants.js (next)" />
    <Callout kind="why">
      <p>
        <strong>The base is never changed.</strong> A feed of a hundred cards shares one definition object. If the first
        narrow card sorted <code>node.children</code> in place, every card would be reordered, and the JSON an editor saves
        would no longer be what was written. So every node is copied (<code>{ ...node }</code>) and every
        <code>children</code> is a new array.
      </p>
    </Callout>
    <Callout kind="why">
      <p>
        <strong>Structure belongs to the base.</strong> A variant changes, hides and reorders nodes; it never adds one or
        moves one to another parent. A node a narrow card needs goes in the base, hidden by the variants that don’t want it.
        So there’s one tree and one set of ids: an editor selects the same node in every variant, and validation checks one
        shape.
      </p>
    </Callout>
  </Step>

  <Step :n="4" title="Sizes, by the widget’s own width">
    <p>
      Three sizes: <strong>narrow</strong> under 300px, <strong>medium</strong> under 500px, <strong>wide</strong> from
      there. <code>WIDGET_SIZES</code> lists each from the width it starts at, widest first, so
      <code>widthToSize</code> takes the first a width reaches. <code>SIZES</code> is the same, read the other way, with
      each size’s range, for an editor to show:
    </p>
    <CodeBlock :code="sizes" file="packages/core/src/definitions/variants.js (next)" />
    <CodeBlock :code="sizesOut" file="SIZES" :numbers="false" />
    <Callout kind="why">
      <p>
        The widget’s width, never the screen’s. The same card is full-width on a phone and one of three columns on a
        tablet; by the screen, the tablet’s narrow column would get the wide look. Measured on itself, a card picks for the
        room it actually has, wherever the app puts it.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="Pick a variant by its rule">
    <p>
      A rule, <code>when</code>, can make up to four checks: an <code>if</code> (chapter 5’s grammar, read through the
      kit), a list of <code>size</code>s, a <code>minWidth</code> and a <code>maxWidth</code>. It holds when every check it
      makes holds, and it must make at least one. Until the width is measured, no width check holds.
    </p>
    <CodeBlock :code="rules" file="packages/core/src/definitions/variants.js (the end)" />
    <p>
      The first variant whose rule holds wins, as the first matching widget did in chapter 5: order is the tie-break. A
      variant with no <code>when</code> never matches, so it’s drawn only when something pins it.
    </p>
  </Step>

  <Step :n="6" title="Measure the widget">
    <p>
      <code>useWidth</code> keeps an element’s width in a ref, with a <code>ResizeObserver</code>. A widget’s root is drawn
      only once it has a definition, so the element may arrive after mounting, or change: <code>follow</code> moves the
      observer to whatever the ref holds now. With no <code>ResizeObserver</code> (a server, a test) the width stays
      <code>undefined</code>, and the base is drawn:
    </p>
    <CodeBlock :code="width" file="packages/core/src/render/useWidth.js" />
  </Step>

  <Step :n="7" title="The widget draws the variant">
    <p>
      <code>Widget</code> takes a <code>variant</code> to <strong>pin</strong>, and says which one it drew with a
      <code>variant</code> event:
    </p>
    <CodeBlock :code="widgetTop" file="packages/core/src/render/Widget.vue (script)" :added="[1, 4, 7, 11, 12, 15, 16]" />
    <p>
      The renderer gets a name now, because the rules read values through it. <code>active</code> is the variant to draw:
      <code>base</code> when pinned to it, the pinned one when the widget has it, else the first whose rule holds for this
      width and data. Pinning an id the widget hasn’t got falls back to the rules, so an app can pin one name across many
      widgets and those without it pick their own. <code>resolved</code> is the definition with it applied:
    </p>
    <CodeBlock :code="widgetBottom" lang="vue" file="packages/core/src/render/Widget.vue (the rest)" :added="[1, 8, 10, 11, 13, 14, 15, 16, 17, 18, 19, 21, 25, 26]" />
    <CodeBlock :code="pinning" lang="vue" file="in an app" />
    <p>And an editor shows the sizes, so they’re exported for it:</p>
    <CodeBlock :code="editing" file="packages/core/src/editing.js" :added="[4]" />
  </Step>

  <C06WidthPreview />

  <Callout kind="tip" title="Lighter than the real thing">
    <p>
      Your variants pick <strong>one</strong> at a time, so in the preview breaking news wins over every width. The prototype
      puts variants in <strong>groups</strong>: the first match in each group applies, and groups combine, so a breaking
      look and a wide look can apply together. Its overrides also reach a node’s actions, styles and <code>if</code>, and a
      rule can test the light or dark scheme. The idea is the same; the real one has more of it.
    </p>
  </Callout>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="6" />
  <SolutionPeek
    :milestone="6"
    :files="['packages/core/src/definitions/variants.js', 'packages/core/src/render/useWidth.js', 'packages/core/src/render/Widget.vue', 'packages/core/src/editing.js']"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
