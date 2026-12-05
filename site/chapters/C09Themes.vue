<script setup>
import { c09Card, c09Kit, c09Story } from '../demo/c09Kit.js'
import C09ThemeSwitch from './parts/C09ThemeSwitch.vue'
import Callout from '../components/Callout.vue'
import CheckYourself from '../components/CheckYourself.vue'
import CodeBlock from '../components/CodeBlock.vue'
import CompareReal from '../components/CompareReal.vue'
import FileTree from '../components/FileTree.vue'
import FinishLine from '../components/FinishLine.vue'
import SolutionPeek from '../components/SolutionPeek.vue'
import Step from '../components/Step.vue'
import YourTurn from '../components/YourTurn.vue'

const example = `/* A block's style, reading tokens, never colours of its own */
.w-card {
  background: var(--w-card-bg);
  border-radius: var(--w-card-radius);
}

/* A theme sets them, on the widget's root */
<div class="w-root" style="--w-surface: #13242f; --w-card-radius: 4px">`

const tokens = `/**
 * Design tokens: named values every block reads as CSS variables (\`accent\` is \`--w-accent\`), so a theme changes how
 * every widget looks without touching one. Scale tokens are the raw steps; role tokens say what a value is for and point
 * at a step. \`styles.css\` declares the same defaults.
 */

/** A token's value as CSS: \`varOf('space-3')\` is \`var(--w-space-3)\`. */
const varOf = (name) => \`var(--w-\${name})\`
const token = (name, value, description) => ({ name, default: value, ...(description && { description }) })

export const tokens = [
  token('bg', 'transparent', 'Behind the whole widget'),
  token('surface', '#f4f4f5', 'Raised areas: cards'),
  token('text', '#18181b'),
  token('muted', '#71717a', 'Captions, secondary details'),
  token('accent', '#c2410c', 'Buttons, kickers, links'),
  token('accent-contrast', '#ffffff', 'Text on the accent colour'),
  token('border', '#e4e4e7', 'Dividers and outlines'),

  token('font', 'system-ui, sans-serif'),
  token('text-sm', '0.82rem'),
  token('text-md', '0.95rem'),
  token('text-xl', '1.35rem'),
  token('weight-bold', '700'),

  token('space-1', '4px'),
  token('space-2', '8px'),
  token('space-3', '12px'),
  token('radius-md', '12px'),
  token('radius-full', '999px'),

  token('gap', varOf('space-2'), 'Between a Stack’s or Repeat’s children'),
  token('title-size', varOf('text-xl')),
  token('body-size', varOf('text-md')),
  token('caption-size', varOf('text-sm')),
  token('card-bg', varOf('surface')),
  token('card-padding', varOf('space-3')),
  token('card-radius', varOf('radius-md')),
  token('button-radius', varOf('radius-full')),
  token('button-padding', \`\${varOf('space-1')} \${varOf('space-3')}\`),
]`

const tokenHelpers = `/** A kit's own tokens' defaults, as values a theme's go over: \`{ "banner-bg": "#172a3a" }\`. */
export const kitTokenDefaults = (kit) => Object.fromEntries((kit?.tokens ?? []).map((t) => [t.name, t.default]))

/** Every token a kit's widgets can read: Curlytail's own, then the kit's. */
export const kitTokens = (kit) => [...tokens, ...(kit?.tokens ?? [])]

/** \`{ "--w-accent": "#c2410c" }\` from \`{ accent: "#c2410c" }\`. Keys already prefixed pass through. */
export function tokenVars(values) {
  return Object.fromEntries(Object.entries(values ?? {}).map(([name, value]) => [name.startsWith('--') ? name : \`--w-\${name}\`, value]))
}`

const styles = `/*
 * The default of every design token (see tokens.js), and the widget's root. The defaults are declared at zero
 * specificity, so a kit's theme, a definition's vars and a variant's vars, all set inline on the widget's root, override
 * them without a fight. Each block draws the rest in its SFC's \`<style>\`, reading the same tokens.
 */

:where(.w-root) {
  /* Colour */
  --w-bg: transparent;
  --w-surface: #f4f4f5;
  --w-text: #18181b;
  --w-muted: #71717a;
  --w-accent: #c2410c;
  --w-accent-contrast: #ffffff;
  --w-border: #e4e4e7;

  /* Type */
  --w-font: system-ui, sans-serif;
  --w-text-sm: 0.82rem;
  --w-text-md: 0.95rem;
  --w-text-xl: 1.35rem;
  --w-weight-bold: 700;

  /* Space and shape */
  --w-space-1: 4px;
  --w-space-2: 8px;
  --w-space-3: 12px;
  --w-radius-md: 12px;
  --w-radius-full: 999px;

  /* Roles: what blocks read, pointing at the scales */
  --w-gap: var(--w-space-2);
  --w-title-size: var(--w-text-xl);
  --w-body-size: var(--w-text-md);
  --w-caption-size: var(--w-text-sm);
  --w-card-bg: var(--w-surface);
  --w-card-padding: var(--w-space-3);
  --w-card-radius: var(--w-radius-md);
  --w-button-radius: var(--w-radius-full);
  --w-button-padding: var(--w-space-1) var(--w-space-3);
}

.w-root {
  background: var(--w-bg);
  color: var(--w-text);
  font-family: var(--w-font);
  font-size: var(--w-body-size);
}`

const indexCss = `import './theme/styles.css'

/** What an app needs: make a kit, theme it, and draw widgets. What an editor needs on top is \`@curlytail/core/editing\`. */
export { default as Widget } from './render/Widget.vue'`

const cardStyle = `.w-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--w-card-radius);
  background: var(--w-card-bg);
}
.w-card-header,
.w-card-body,
.w-card-footer {
  display: flex;
  padding: var(--w-card-padding);
}`

const buttonStyle = `.w-button {
  padding: var(--w-button-padding);
  border: 1px solid var(--w-accent);
  border-radius: var(--w-button-radius);
  background: transparent;
  color: var(--w-accent);
  font: inherit;
  font-size: var(--w-caption-size);
  cursor: pointer;
}
.w-button.is-active {
  background: var(--w-accent);
  color: var(--w-accent-contrast);
}`

const textStyle = `.w-text--title {
  font-size: var(--w-title-size);
  font-weight: var(--w-weight-bold);
}
.w-text--caption {
  font-size: var(--w-caption-size);
  color: var(--w-muted);
}`

const gapDefault = `    gap: { type: 'string', default: 'var(--w-gap)' },`

const themes = `/** A named set of token values. \`dark\` names a light theme's partner; \`scheme\` marks a dark one nobody names. */
export const defineTheme = (theme) => theme

export const lightTheme = defineTheme({ id: 'light', label: 'Light', dark: 'dark', values: {} })

export const darkTheme = defineTheme({
  id: 'dark',
  label: 'Dark',
  // Dark on its own too, when a kit uses it without lightTheme.
  scheme: 'dark',
  values: {
    bg: '#18181b',
    surface: '#27272a',
    text: '#fafafa',
    muted: '#a1a1aa',
    accent: '#fb923c',
    'accent-contrast': '#1c1917',
    border: '#3f3f46',
  },
})`

const kitThemes = `import { builtinBlocks } from '../blocks/builtin/index.js'
import { RESERVED_SOURCES } from '../scope.js'
import { lightTheme, tokens as builtinTokens } from '../theme/tokens.js'
import { checkedSource } from './defineSource.js'

// …emptyLookup, sourcesFrom and blocksFrom, as before

const TOKEN_NAME = /^[a-z][a-z0-9-]*$/

/** A kit's own tokens, beside Curlytail's: each \`{ name, default, description? }\`, its name new. */
function tokensFrom(givenTokens = []) {
  const builtinNames = new Set(builtinTokens.map((token) => token.name))
  const tokens = []
  for (const token of givenTokens) {
    if (!TOKEN_NAME.test(token?.name ?? '')) throw new Error(\`[curlytail] a token's name is lowercase letters, digits and dashes: "\${token?.name}"\`)
    if (builtinNames.has(token.name)) throw new Error(\`[curlytail] "\${token.name}" is a built-in token: set it in a theme\`)
    if (tokens.some((kept) => kept.name === token.name)) throw new Error(\`[curlytail] two tokens share the name "\${token.name}"\`)
    if (typeof token.default !== 'string') throw new Error(\`[curlytail] token "\${token.name}" needs a default\`)
    tokens.push({ name: token.name, default: token.default, ...(token.description && { description: token.description }) })
  }
  return tokens
}

/**
 * Everything an app lets its widgets use: its \`sources\` (what bindings read), its own \`blocks\` beside the built-in
 * ones, its \`themes\` (the first is the default; light alone when it gives none), its own \`tokens\` beside Curlytail's,
 * and two hooks: \`guard\`, asked before every action (false, or a promise of false, stops it), and \`track\`, told of
 * each. A kit is a value, not a registry: two can share a page. Throws a sentence for anything that's wrong.
 */
export const createKit = ({ id, sources, blocks, themes, tokens, guard, track } = {}) => ({
  id,
  sources: sourcesFrom(sources),
  blocks: blocksFrom(blocks),
  themes: themes?.length ? themes : [lightTheme],
  tokens: tokensFrom(tokens),
  guard,
  track,
})`

const brand = `const harbour = defineTheme({
  id: 'harbour',
  label: 'Harbour',
  dark: 'harbour-night',
  values: { surface: '#e8f1f2', accent: '#0f766e', 'kicker-bg': '#172a3a', 'card-radius': '4px' },
})
const harbourNight = defineTheme({ id: 'harbour-night', label: 'Harbour night', values: { bg: '#0b1620', … } })

const kit = createKit({
  sources: [storySource],
  blocks: [kickerBlock],
  themes: [lightTheme, darkTheme, harbour, harbourNight],
  tokens: [{ name: 'kicker-bg', default: 'var(--w-accent)', description: 'Behind a Kicker' }],
})`

const device = `import { onScopeDispose, ref } from 'vue'
import { kitTokenDefaults, tokenVars } from './tokens.js'

const QUERY = '(prefers-color-scheme: dark)'

let preferred
let listeners = 0
let media
const readPreference = () => {
  if (preferred && media) preferred.value = media.matches ? 'dark' : 'light'
}

/** The device's colour scheme, from one media query shared by every widget. */
export function usePreferredScheme() {
  if (!preferred) preferred = ref('light')
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    if (listeners++ === 0) {
      media = window.matchMedia(QUERY)
      readPreference()
      media.addEventListener('change', readPreference)
    }
    onScopeDispose(() => {
      if (--listeners === 0) media?.removeEventListener('change', readPreference)
    })
  }
  return preferred
}`

const partners = `/** The scheme a widget is drawn in: \`light\` or \`dark\` when it's asked for one, else the device's. */
export const resolveScheme = (preference, device) => (preference === 'light' || preference === 'dark' ? preference : device)

/** A theme's scheme: dark when it says so or another theme names it as its \`dark\`, otherwise light. */
export const themeScheme = (kit, theme) => theme.scheme ?? (kit.themes.some((t) => t.dark === theme.id) ? 'dark' : 'light')

const getTheme = (kit, id) => (id && kit.themes.find((t) => t.id === id)) || kit.themes[0]

/** The theme for a scheme: itself, its partner, or (when none was named) the kit's first of that scheme. */
export function themeForScheme(kit, id, scheme) {
  const base = getTheme(kit, id)
  if (themeScheme(kit, base) === scheme) return base
  const partner = scheme === 'dark' ? kit.themes.find((t) => t.id === base.dark) : kit.themes.find((t) => t.dark === base.id)
  return partner ?? (id ? undefined : kit.themes.find((t) => themeScheme(kit, t) === scheme)) ?? base
}`

const themeVars = `/**
 * A kit's look in a scheme as inline CSS variables, as a widget's root has it: \`color-scheme\`, the kit's own tokens'
 * defaults, then its theme's values (\`themeId\`, or its first, swapped for its partner in that scheme).
 */
export const themeVars = (kit, themeId, scheme) => ({
  'color-scheme': scheme,
  ...tokenVars(kitTokenDefaults(kit)),
  ...tokenVars(themeForScheme(kit, themeId, scheme).values),
})`

const widgetScript = `import { resolveScheme, themeForScheme, themeVars, usePreferredScheme } from '../theme/scheme.js'
import { tokenVars } from '../theme/tokens.js'

const props = defineProps({
  // …kit, definition, definitions, data, index, context and variant, as before
  /** One of the kit's themes by id. Defaults to the kit's first. */
  theme: { type: String, default: undefined },
  /** \`auto\` follows the device; \`light\` or \`dark\` forces one, switching the theme to its partner. */
  scheme: { type: String, default: 'auto' },
})

// …the renderer, the variant and \`resolved\`, as before

const device = usePreferredScheme()
const scheme = computed(() => resolveScheme(props.scheme, device.value))
const theme = computed(() => themeForScheme(kit.value, props.theme, scheme.value))
// The kit's look in its scheme (its tokens' defaults, then its theme's values), then the widget's vars, which
// \`applyVariant\` has put the variant's over.
const style = computed(() => ({ ...themeVars(kit.value, props.theme, scheme.value), ...tokenVars(resolved.value?.vars) }))`

const widgetTemplate = `<template>
  <div
    v-if="resolved"
    ref="root"
    class="w-root"
    :data-widget="resolved.id"
    :data-variant="active"
    :data-theme="theme.id"
    :data-scheme="scheme"
    :style="style"
  >
    <WidgetNode :node="resolved.root" :locals="NO_LOCALS" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>`

const varsExample = `{
  "version": 2,
  "id": "story-card",
  "vars": { "card-padding": "14px" },
  "variants": [{ "id": "loud", "vars": { "accent": "#be123c" } }],
  "root": { … }
}`

const withVars = `/**
 * The kit with \`vars\` over every one of its themes: a library's own look, which each widget's \`vars\` go over in turn.
 * The kit itself when there are none.
 */
export function withVars(kit, vars) {
  if (!vars || !Object.keys(vars).length) return kit
  const over = tokenVars(vars)
  return { ...kit, themes: kit.themes.map((theme) => ({ ...theme, values: { ...tokenVars(theme.values), ...over } })) }
}`

const exports = `// packages/core/src/index.js
export { defineTheme, lightTheme, darkTheme, tokens } from './theme/tokens.js'

// packages/core/src/editing.js
export { kitTokens, tokenVars, withVars } from './theme/tokens.js'
export { resolveScheme, themeForScheme } from './theme/scheme.js'`

const files = [
  { path: 'packages/core/src/theme/tokens.js', change: 'new', note: 'tokens, themes, tokenVars, withVars' },
  { path: 'packages/core/src/theme/styles.css', change: 'new', note: 'the defaults, at zero specificity' },
  { path: 'packages/core/src/theme/scheme.js', change: 'new', note: 'schemes and partners, themeVars' },
  { path: 'packages/core/src/blocks/builtin/Button.vue', change: 'edit', note: 'tokens' },
  { path: 'packages/core/src/blocks/builtin/Card.vue', change: 'edit', note: 'tokens' },
  { path: 'packages/core/src/blocks/builtin/Repeat.vue', change: 'edit', note: 'gap' },
  { path: 'packages/core/src/blocks/builtin/Stack.vue', change: 'edit', note: 'gap' },
  { path: 'packages/core/src/blocks/builtin/Text.vue', change: 'edit', note: 'tokens' },
  { path: 'packages/core/src/kit/createKit.js', change: 'edit', note: 'themes, tokens' },
  { path: 'packages/core/src/render/Widget.vue', change: 'edit', note: 'theme, scheme, the root’s style' },
  { path: 'packages/core/src/index.js', change: 'edit' },
  { path: 'packages/core/src/editing.js', change: 'edit' },
]

const tasks = [
  { id: 'themes-tokens', text: 'Make <code>packages/core/src/theme/</code>, and write <code>theme/tokens.js</code>: <code>tokens</code>, <code>tokenVars</code>, <code>kitTokenDefaults</code>, <code>kitTokens</code>.' },
  { id: 'themes-styles', text: 'Write <code>theme/styles.css</code>, the same defaults under <code>:where(.w-root)</code>, and import it from <code>index.js</code>.', hint: 'A test of your own that reads both and compares them keeps the two from drifting apart.' },
  { id: 'themes-blocks', text: 'Make every built-in block read <code>var(--w-…)</code> only: no colour, size or radius of its own.' },
  { id: 'themes-kit', text: 'Add <code>defineTheme</code>, <code>lightTheme</code>, <code>darkTheme</code> and <code>withVars</code> to <code>tokens.js</code>, and give <code>createKit</code> its <code>themes</code> and checked <code>tokens</code>.' },
  { id: 'themes-scheme', text: 'Write <code>theme/scheme.js</code>: <code>usePreferredScheme</code>, <code>resolveScheme</code>, <code>themeScheme</code>, <code>themeForScheme</code> and <code>themeVars</code>.' },
  { id: 'themes-widget', text: 'Give <code>Widget</code> its <code>theme</code> and <code>scheme</code>, set the layers on its root, export what’s new, and run <code>npm run check 9</code>.' },
]

const compare = [
  {
    path: 'theme/tokens.js',
    adds: [
      'Ninety-five tokens: more scales and roles for every built-in block, such as a card’s shadow and border, a carousel item’s width, alert and success colours.',
      '<code>STABLE_TOKENS</code>: the ones a block made outside Curlytail (a web component) can build against, which keep their names.',
      'Helpers for <code>light-dark()</code> values, one colour for each scheme in a single token, which an editor splits and joins.',
    ],
  },
  {
    path: 'theme/scheme.js',
    adds: ['The same rules as yours: one shared media query, and a theme’s partner found from either side. It also says why <code>color-scheme</code> is set: <code>light-dark()</code> values inside pick their half by it.'],
  },
  {
    path: 'definitions/validate/warnings.js',
    adds: [
      '<code>tokenWarnings</code>: a <code>var(--w-…)</code> that no token or theme declares, which would quietly fall back.',
      '<code>schemeWarnings</code>: a widget setting a colour that dark mode should change, unless it uses <code>light-dark()</code> or says its colours are fixed.',
    ],
  },
]

const questions = [
  {
    q: 'Why does a block read <code>var(--w-card-bg)</code> rather than a colour of its own?',
    a: 'So the look is decided in one place, outside every block. A theme, a library or a single widget can change it without editing a block, and dark mode is a theme, not a second set of components.',
  },
  {
    q: 'Why are the defaults declared under <code>:where(.w-root)</code>?',
    a: '<code>:where</code> has zero specificity, so anything else wins: the theme and vars set inline on the root, and an app’s own stylesheet. A default should never fight what overrides it.',
  },
  {
    q: 'In what order do values land on the root, and why that order?',
    a: 'The kit’s own tokens’ defaults, then the theme’s values, then the definition’s <code>vars</code>, then the variant’s. Each is more particular than the one before: the kit’s look, then one widget’s exception, then one variant of it.',
  },
  {
    q: 'Why does a light theme name its dark partner, rather than the widget being told a dark theme?',
    a: 'Apps ask for a scheme (“follow the device”, “dark”), not a theme. With partners, <code>scheme: "dark"</code> turns the brand’s light theme into the same brand’s dark one, and the app never needs to know their names.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Every block so far has its own colours: the Card’s grey, the Button’s orange. A publication with a navy brand would
      have to edit every block. Dark mode would mean a second set of blocks, and one widget that wants a rounder card has
      no way to say so.
    </p>
  </Callout>

  <p>
    So blocks never hold a look of their own. They read <strong>design tokens</strong>: named CSS variables,
    <code>--w-accent</code>, <code>--w-card-bg</code>. A <strong>theme</strong> is a set of token values, set on the
    widget’s root, and it has a dark partner for dark mode. A widget can set a few tokens itself, its
    <code>vars</code>, and a variant can set its own over those.
  </p>
  <CodeBlock :code="example" lang="css" file="tokens, read and set" :numbers="false" />

  <h2>Build it</h2>

  <Step :n="1" title="Tokens, as a list">
    <p>
      Each token has a name and a default. <strong>Scale</strong> tokens are the raw steps (<code>space-3</code>,
      <code>text-xl</code>). <strong>Role</strong> tokens say what a value is for (<code>card-padding</code>), and point
      at a step:
    </p>
    <CodeBlock :code="tokens" file="packages/core/src/theme/tokens.js" />
    <Callout kind="why">
      <p>
        Roles pointing at scales give a theme two levers. Changing <code>space-3</code> moves every padding built on it;
        changing <code>card-padding</code> moves only cards. A block always reads a role, so a theme can be as broad or as
        exact as it likes.
      </p>
    </Callout>
    <p>
      In JSON and in themes a token is its plain name (<code>accent</code>), and on the page it’s a variable
      (<code>--w-accent</code>). <code>tokenVars</code> turns one into the other. A kit can add tokens of its own, so
      the same file answers their defaults and every token a widget can read:
    </p>
    <CodeBlock :code="tokenHelpers" file="packages/core/src/theme/tokens.js" />
  </Step>

  <Step :n="2" title="The defaults, in CSS">
    <p>
      The same defaults are declared in CSS, on every widget’s root, so a widget with no theme at all still looks right:
    </p>
    <CodeBlock :code="styles" lang="css" file="packages/core/src/theme/styles.css" />
    <Callout kind="why">
      <p>
        <code>:where()</code> has zero specificity. The theme and the widget’s vars are set inline on the root, and an
        app’s stylesheet may set tokens too: every one of them wins over a default without a fight, and without
        <code>!important</code>.
      </p>
    </Callout>
    <p><code>@curlytail/core</code> brings its styles with it, so an app that draws a widget has them:</p>
    <CodeBlock :code="indexCss" file="packages/core/src/index.js" :added="[1, 3]" />
    <Callout kind="warn">
      <p>
        The list in <code>tokens.js</code> and the list in <code>styles.css</code> say the same thing twice. JavaScript
        needs it (an editor lists tokens, a kit’s are checked against it), and CSS needs it (no script runs for a style).
        Keep them in step.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="Blocks read only tokens">
    <p>Every colour, size and radius in a built-in block becomes a token. The Card:</p>
    <CodeBlock :code="cardStyle" lang="css" file="packages/core/src/blocks/builtin/Card.vue (style)" :added="[5, 6, 12]" />
    <p>The Button, whose pressed state uses <code>accent-contrast</code> for words on the accent:</p>
    <CodeBlock :code="buttonStyle" lang="css" file="packages/core/src/blocks/builtin/Button.vue (style)" :added="[2, 3, 4, 6, 8, 12, 13]" />
    <p>Text’s title and caption. A caption is now the <code>muted</code> colour, not a faded one, so dark mode can pick it:</p>
    <CodeBlock :code="textStyle" lang="css" file="packages/core/src/blocks/builtin/Text.vue (style)" :added="[2, 3, 6, 7]" />
    <p>A Stack’s, a Repeat’s and a Card’s <code>gap</code> props default to the token, so a node that sets none follows the theme:</p>
    <CodeBlock :code="gapDefault" file="Stack.vue, Repeat.vue and Card.vue (spec)" :added="[1]" />
  </Step>

  <Step :n="4" title="Themes, and a kit’s own tokens">
    <p>
      A theme is an <code>id</code>, a <code>label</code> and its <code>values</code>, by token name. Light changes
      nothing (the defaults are light). Dark sets the colours. <code>defineTheme</code> gives the theme back as it is:
      it’s there so a kit’s file reads clearly, and so a theme has one place to be typed.
    </p>
    <CodeBlock :code="themes" file="packages/core/src/theme/tokens.js" />
    <p>
      A kit takes its <code>themes</code> (the first is its default) and <code>tokens</code> of its own, for its own
      blocks. A kit’s token is checked as a source is, by throwing a sentence: it’s a programmer’s mistake.
    </p>
    <CodeBlock :code="kitThemes" file="packages/core/src/kit/createKit.js" :added="[3, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 26, 27, 28, 30, 34, 35]" />
    <p>A kit with a brand’s pair of themes, and a token of its own for its own block, then reads like this:</p>
    <CodeBlock :code="brand" file="in an app’s kit" />
    <Callout kind="why">
      <p>
        A kit’s token can’t reuse one of Curlytail’s names. <code>accent</code> already means something to every built-in
        block; a kit that wants a different accent sets it in a theme. A new name, with a default, is a new thing blocks
        can read.
      </p>
    </Callout>
  </Step>

  <Step :n="5" title="Light, dark and partners">
    <p>
      A widget is drawn in a <strong>scheme</strong>, light or dark. By default it follows the device. Every widget
      shares one media query, listened to while any widget is drawn:
    </p>
    <CodeBlock :code="device" file="packages/core/src/theme/scheme.js" />
    <p>
      A light theme names its dark <strong>partner</strong> (<code>dark: 'harbour-night'</code>). So a theme’s scheme is
      dark when it says so, or when another theme names it as its partner. <code>themeForScheme</code> answers the theme
      to draw: the one asked for when its scheme fits, otherwise its partner:
    </p>
    <CodeBlock :code="partners" file="packages/core/src/theme/scheme.js" />
    <Callout kind="why">
      <p>
        An app asks for a scheme (“follow the device”, “dark”), never a theme’s name. With partners, the brand’s light
        theme turns into the same brand’s dark one, and nothing outside the kit needs to know what they’re called.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="Who wins, on the root">
    <p>
      Everything lands on the widget’s root as inline variables, in order, each layer over the one before:
    </p>
    <ol>
      <li>the kit’s own tokens’ defaults;</li>
      <li>the theme’s values, in the scheme it’s drawn in;</li>
      <li>the definition’s <code>vars</code>;</li>
      <li>the variant’s <code>vars</code>, which <code>applyVariant</code> already put over the definition’s (chapter 6).</li>
    </ol>
    <p><code>themeVars</code> makes the first two, with <code>color-scheme</code> so the browser’s own controls match:</p>
    <CodeBlock :code="themeVars" file="packages/core/src/theme/scheme.js" />
    <p><code>Widget</code> takes a <code>theme</code> and a <code>scheme</code>, and adds the widget’s vars last:</p>
    <CodeBlock :code="widgetScript" file="packages/core/src/render/Widget.vue (script)" :added="[1, 2, 6, 7, 8, 9, 14, 15, 16, 17, 18, 19]" />
    <CodeBlock :code="widgetTemplate" lang="vue" file="packages/core/src/render/Widget.vue (template)" :added="[8, 9, 10]" />
    <p>A widget’s vars, and a variant’s over them, are plain token names:</p>
    <CodeBlock :code="varsExample" lang="json" file="a definition’s vars" :numbers="false" />
    <p>
      <code>data-theme</code> and <code>data-scheme</code> say what was drawn, for an app’s own CSS and for tests. A
      library can have a look of its own too, over every theme of the kit: <code>withVars</code> lays its vars over each
      one, and gives the kit back unchanged when there are none:
    </p>
    <CodeBlock :code="withVars" file="packages/core/src/theme/tokens.js" />
    <p>Themes are what an app needs; the rest is what an editor needs:</p>
    <CodeBlock :code="exports" file="packages/core/src/index.js and editing.js" :added="[2, 5, 6]" />
  </Step>

  <C09ThemeSwitch :kit="c09Kit" :definition="c09Card" :data="c09Story" />

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="9" />
  <SolutionPeek
    :milestone="9"
    :files="[
      'packages/core/src/theme/tokens.js',
      'packages/core/src/theme/scheme.js',
      'packages/core/src/blocks/builtin/Button.vue',
      'packages/core/src/blocks/builtin/Card.vue',
      'packages/core/src/blocks/builtin/Repeat.vue',
      'packages/core/src/blocks/builtin/Stack.vue',
      'packages/core/src/blocks/builtin/Text.vue',
      'packages/core/src/kit/createKit.js',
      'packages/core/src/render/Widget.vue',
      'packages/core/src/index.js',
      'packages/core/src/editing.js',
    ]"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
