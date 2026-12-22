<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/pegboard.svg" width="176" height="176" alt="Curlytail Pegboard">

# @curlytail/pegboard

</div>

What an editor in Vue is made of, so each editor only says what it does. Its parts are drawn with Reka UI's behaviour
under pegboard's own stylesheet, with no component library and no CSS framework.

```bash
npm install vue reka-ui @vueuse/core @munsonlabs/sigil https://pkg.pr.new/munsonlabs/curlytail/@curlytail/pegboard@main
```

Every part's demo, props, slots and types: its playground, `curlytail-pegboard.pages.dev`. Installing it, its look and
its parts by group: in the docs, [Pegboard](https://curlytail-docs.pages.dev/pegboard/getting-started/introduction).

## Where things are

`src/` is its `index.ts` and six folders, by what a file is:

| Folder                   | What's in it                                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| `src/components/<kind>/` | Only components, a folder for each kind, as the playground's sidebar groups them                      |
| `src/composables/`       | Every `use…`, a file each, named for its main one (`useZoom.ts`)                                      |
| `src/utils/`             | Plain functions, each used on its own or by several parts (`formatWhen.ts`, `snap.ts`, `slugify.ts`)  |
| `src/features/<name>/`   | The other entries (`drag`, `docks`, `tree`, `devices`, `tour`, `json`), a folder each, with its guide |
| `src/types/`             | What several parts share, a file for each kind of part and each feature                               |
| `src/styles/`            | The global stylesheet, `style.css`'s files, a file each in the order they cascade                     |

- In `src/components/<kind>/`, each part is in a folder named for it, with its sheets in `styles/` and its docs, types
  and helpers in `scripts/` ([Writing a part](#writing-a-part)).
- A composable's file also holds the functions it's made of (`useFitLevel.ts`, with `overlapping` and `offEdge`).
- A feature's folder is laid out the same way inside: its `index.ts`, its parts in `components/`, and its composables
  and plain functions in `scripts/`.
- `src/types/` has `keys.ts` (shortcuts and commands), `page.ts` (the theme and page changes), `labels.ts`, `docs.ts`
  (what a `docs` export holds), `docsSite.ts` (a docs site's pages, for the `Docs*` parts), `prose.ts`
  (`ProseCallout`'s kinds), `style.d.ts` (for `style.css`) and `vite-env.d.ts`.

A part's name says what it is. `Base*` is a primitive every other part is drawn with (a button, a menu, a field).
`Editor*` is the editor's own shell (a surface, a pill, a panel's head, a toolbar). Every other part is named for what
it is (`NumberField`, `ColourSwatch`, `LayerTree`).

In `src/`, everything, types too, is imported by a relative path. An app may read pegboard's source (its `source`
export condition), and there an alias would mean the app's own folder. Only `test/` imports by `@/` (`src/`).
`npm run check` checks the types too: `vp check` checks the scripts, and `vue-tsc` the components.

A new part needs its demo and usage in the playground (`playground/lib/catalogue.ts`), its reference made from its
source; the playground's tests fail until each part has its usage. A new group also needs its row in the docs'
[Parts](https://curlytail-docs.pages.dev/pegboard/parts).

## Writing a part

How a component in pegboard is laid out and styled, so any app can theme it and any part can be read like the rest.
`BaseButton`, `BaseInput` and the menu (`BaseDropdownMenu/`, its `BaseMenuContent.vue`) are written this way: copy them.

Every part is a folder named for it, even a part of one file, with each concern in a file of its own. Only `.vue` files
are at its top. Its sheets are in `styles/` and its scripts in `scripts/`, and a part with none of one has no such
folder:

```
components/<kind>/<Part>/
  <Part>.vue              <script setup> and the template; its sheet at the bottom: <style scoped src="./styles/<Part>.css"></style>
  <Piece>.vue             a piece it's made of, with a sheet of its own (BaseDropdownMenu/BaseMenuContent.vue)
  styles/
    <Part>.css            its look, scoped
    <Part>.<what>.css     a global sheet, only where one is allowed (below), named for what it styles: BaseSelect.list.css
    <Piece>.css           a piece's sheet, beside its part's
  scripts/
    <Part>.docs.ts        its `docs`, for the playground: nothing imports it, so no build has it
    <Part>.types.ts       its own types: its props, events, slots, `ui`'s parts, the items it takes
    <Piece>.docs.ts       a piece's, where it has its own
    <helper>.ts           its helpers, plain functions and its own composables
```

- **The `.vue` is its script and its template.** A plain `<script lang="ts">` is only for what runs once, when the
  part is first loaded (`BaseIcon` registers its icons there).
- **A piece it's made of** lives in its folder, as a `.vue` with its sheet in `styles/`, and has a `.docs.ts` only if
  it's documented on its own. A piece several parts draw is a part of its own (`BaseDialogHeading`).
- **Its types** are imported from its `.types.ts`, and exported by the entry it's in (`export type * from …`), as every
  type is. What several parts share stays in `src/types/<kind>.ts`.
- **A feature** (`src/features/<name>/`) is its `index.ts`, its parts in `components/` (each in its folder as above),
  and its composables and plain functions in `scripts/`.

How it's styled:

- **Tokens first.** A colour, corner, shadow, size step, speed, easing or layer (`z-index`) an app might theme is an
  `--editor-*` token ([Tokens](https://curlytail-docs.pages.dev/pegboard/the-look#tokens)), never a literal, and the same role reads the same token in every part. A
  value written in more than one part becomes a token.
- **Its own custom properties are named for it**: `--base-<part>-<thing>` (`--base-button-height`,
  `--base-menu-item-tone`), never bare (`--tone`, `--focus`), so an app's own variables can't leak in.
  - **Public** ones are what an app or a context sets to change it. The part never declares them. It reads each with
    its own value as the fallback (`height: var(--base-button-height, auto)`), so one set on any element around it
    wins. Each is listed in its `docs` export, under `cssVariables`, and shown in its reference.
  - **Private** ones are its working values. They're its colour (`--base-button-tone`), what its tints are mixed from
    (`--base-button-fill`, the tone, but a warning's `--editor-warning-fill`), its focus ring (`--base-button-focus`),
    and its size step's values (`--base-button-step-gap: var(--editor-size-xs-gap)`), which its `data-size` rules set.
- **Variants are data attributes** on its root (`data-size`, `data-color`, `data-variant`). Its style block is in this
  order: the root, its inner parts, its states (focus, disabled, loading), its sizes, its colours, its variants, and
  last, what's drawn over a variant (a field marked invalid). The names are the same everywhere: `size` is a `BaseSize`
  (`xs` to `xl`), `color` a `BaseColour`, `orientation` a `BaseOrientation`, and a variant drawn bare is `none`.
- **A field** (a control a value is typed, picked or turned in) takes `class` and `style` on its root, and any other
  attribute or listener on the native control inside (`aria-label`, `@keydown`). It has a `color`, and exposes `el`
  (that control) and `focus()`.
- **No specificity.** Every selector is in `:where()`, so any class an app gives it wins, and source order decides
  between its own rules.
- **Disabled is marked once.** A part whose rules ask more than once whether it's disabled marks its root
  `data-disabled` (as Reka UI's parts mark theirs), and its hovers are `:not([data-disabled])`.
- **`data-slot` on every inner element**, and a `ui` prop of a class for each, by the same names
  (`ui: { base, label, leadingIcon, trailingIcon }`). Slot names are public: never rename one.
- **Scoped**, but for two reasons the sheet is global (`<style src="./styles/<Part>.<what>.css">`, no `scoped`), and
  its first line says which. Either what it draws is rendered outside its template's reach (portalled inside Reka UI's
  parts, or drawn by another library), or it styles a class it gives another part's inner element through that part's
  `ui` (a scoped sheet reaches only the other part's root).
  - A part never reaches into another with `:deep()`. It gives the other a class (through its `ui`, or `class`), or
    sets its custom properties. A class given to a part it draws is styled after that part's own rules (that part is
    imported first), so it wins.
  - The one `:deep()` is for what an app slots in. Vue only honours `:slotted()` written inline in the `.vue`, not in a
    sheet given by `src`, so a sheet styles slotted content as `:where(.part-slot) :deep(…)`.
- **A context's look comes from the part.** A toolbar or a dense inspector doesn't restyle the parts inside it with
  descendant selectors. It sets their custom properties, or, when that can't say it, provides a value the part reads
  and turns into a data attribute.
- **Every part, not only the base ones.** A part that isn't `Base*` follows the same rules, named for itself. Its
  root's class and its custom properties are its name in kebab case (`NumberField`: `.number-field`,
  `--number-field-height`; `EditorIconButton`: `.editor-icon-button`, `--editor-icon-button-size`). Its inner
  elements' classes are the root's and the slot's (`.number-field-label`). A token is named for a role
  (`--editor-field`, `--editor-surface`), never for a part, and no part is named for a token's role, so the two never
  meet. Its root's `data-slot` is `root`, and one drawn as a base part keeps that part's.
- **Logical properties** (`margin-inline-start`, `inset-inline-end`, `text-align: start`), so a part reads right to
  left too, and a shorthand where one says it (`border-block-end: 1px solid …`, `transition: opacity …`). What CSS
  alone can't turn says so for right to left:
  - an icon pointing along the line takes `.editor-directional`;
  - a gradient or a slide that runs toward the end is flipped under `:dir(rtl)`;
  - arrow keys read as the line runs are `keyAlongText(key, isRightToLeft(element))` (`src/utils/direction.ts`), read
    as they're pressed;
  - a side an app names is `start` or `end`, which `useDrawnSide` turns into the `left` or `right` Reka UI and vaul-vue
    place it at.

  Only what's drawn in a picture's own space (the canvas, a chart) stays left to right.

- **A value is a `v-model`**, and what a part offers to pick from is its `items`. A change that joins the undo step
  before it (a drag's moves after its first) says so as `update:modelValue`'s second argument, `{ record: false }`
  (`ChangeOptions`). So an app with an undo history listens with `@update:model-value="(value, options) => …"`, and
  one without binds `v-model`. A part declares its model with `defineModel`, unless it passes `ChangeOptions`. Then it
  has a `modelValue` prop and a typed `update:modelValue` emit, since `defineModel`'s own event would hide the second
  argument's type from an app's listener.
- **Words from labels.** A part says nothing in English itself. Its words are `useLabels()` keys. A word several parts
  say is a plain key (`close`, `search`), and a part's own begin with its name (`fontPickerSearch`). Words with a name
  in them hold it as `{name}`, filled by `fillLabel` (`'Resize {pane}'`). A prop for the same words wins.

```vue
<template>
  <span data-slot="base" :class="['base-chip', ui?.base]" :data-size="size" :data-disabled="disabled || undefined">
    <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['base-chip-icon', ui?.icon]" />
    <span data-slot="label" :class="['base-chip-label', ui?.label]">{{ label }}</span>
  </span>
</template>

<style scoped src="./styles/BaseChip.css"></style>
```

```css
/* styles/BaseChip.css */
:where(.base-chip) {
  --base-chip-step-gap: var(--editor-size-md-gap);
  gap: var(--base-chip-gap, var(--base-chip-step-gap));
  border-radius: var(--base-chip-radius, var(--editor-radius-control));
}
:where(.base-chip:not([data-disabled]):hover) {
  background: var(--editor-field);
}
:where(.base-chip[data-size='xs']) {
  --base-chip-step-gap: var(--editor-size-xs-gap);
}
```

```css
/* An app's toolbar, sizing the buttons in it: */
.my-toolbar {
  --base-button-height: 1.75rem;
  --base-button-icon-alone-size: 1.75rem;
  --base-button-icon-alone-padding: 0;
}
```

## Working on it

`playground/` is pegboard's docs, laid out as an editor made with pegboard.

- Its front page (`#/`) says what pegboard is, points at its guides, and shows every part by kind, as a card with a
  small live preview of its demo.
- Each part's page (`#/<id>`, `#/number-field`) is its demo in a titled frame, drawn light or dark, at a phone's, a
  tablet's or the whole width. Beside it are its docs, in tabs:
  - **About**: what it is, its usage to copy, what to try, and how it works.
  - **Props**: its controls, while the frame draws the one part they set instead of the sheet (`#/<id>/props`).
  - **Code**: the demo's own source, the full showcase, under the markup for the props set, once any are.
  - **Reference**: each component's props and v-models, events, slots, CSS variables and what it exposes, and a
    function's signature and parameters. It's read from the source, and filtered by name.
- Its guides (`#/start-here`), first in the sidebar, are pages of words with examples drawn live over their code
  (below).
- ⌘K finds a part or a guide. ¶ beside the theme turns the whole page right to left, remembered as the theme is.

It reads pegboard from its source, so every change shows at once, though a new file in `src/` needs it started again.
It never ships: `files` publishes only `dist` and the stylesheet.

| In `playground/` | What it is                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `app/`           | The page's own components, each a folder as a part is: `App/`, `FrontPage/`, `DemoStage/`, `Inspector/`, …       |
| `app/specimens/` | What a demo lays its parts out with: `SpecimenSheet`, `SpecimenGrid`, `SpecimenRow`, `SpecimenItem` (below)      |
| `lib/`           | What the page reads: `catalogue.ts` (every part, by kind), `route.ts` (the address), `api.ts` (the reference), … |
| `demos/<kind>/`  | Each part's demo, in a folder named for its kind (`demos/fields/NumberFieldDemo.vue`), as `src/` is              |
| `guides/`        | Each guide's markdown (`start-here.md`), and the examples it draws in a folder named for it (`start-here/`)      |
| `public/`        | The pictures the demos show                                                                                      |

### Writing a guide

A guide takes a newcomer from nothing to something working: Start here, and a recipe for each kind of screen (an
editor, a dashboard, a settings page). It's a `guides/<id>.md`, listed in `lib/guides.ts`, and the examples it draws
are the `.vue` files in `guides/<id>/`.

Where its markdown says `<!-- example: Toolbar.vue -->`, the page draws that file live, over its whole source (styles
too), with a copy button. `wide` after the name draws it as wide as the page (a form with its labels beside its
fields). `tall` draws it as wide, in a tall frame with its page's height (an editor, a dashboard). A recipe builds its
screen in steps, each a whole file grown from the one before.

- **Every example is a whole file an app can copy as it is.** It imports only `vue`, pegboard's entries and pegboard's
  peers (`@vueuse/core`, `@munsonlabs/sigil`, `reka-ui`), never the playground, and lives inside the app's `BaseApp`.
  `test/playground/guides.spec.ts` fails on an example that imports anything else, or that no guide draws.
- **Plain, short English**, in sentences a beginner follows, top to bottom. Each step says what it adds, then shows it.
- A link to another page is its address (`#/dashboard-recipe`). Each feature's `README.md` (`src/features/<name>/`) is
  a guide too, drawn from the file itself, and its links to another feature's README go to that one's guide.

The accessibility spec mounts every example, as it does every demo.

### Writing a demo

A demo is a `<Part>Demo.vue` in `demos/<kind>/`, listed in `lib/catalogue.ts`. It's the example of how to use its part:
the Code tab shows its script and template (not its styles), so it's written as an app would write it. The frame
centres it on the canvas, and draws it in the theme and width picked above it, so it sets no size, background or theme
of its own. One that needs the whole frame (a canvas, the docks) is listed `full`, and fills it.

It's a specimen sheet: every variant, colour, size and state the part has, each named, so nothing on it needs guessing
at. `app/specimens/` lays one out:

- `SpecimenSheet` goes round them all, one labelled block under another.
- `SpecimenGrid` is for two axes at once. It draws the part for each of `rows` × `columns` (variants down, colours
  across), each named at its edge (`rowName` and `columnName`, when a value isn't the name to show).
- `SpecimenRow` is for one. It draws the part for each of `items` (the sizes, `xs` to `xl`) by its `item` slot, each
  named under it. Or it holds `SpecimenItem`s, each with its own `label` (the states: Disabled, Loading, Invalid).
- Anything else (a working example: a form, a toolbar) is a block of its own after them, under its own `SpecimenRow`'s
  label.

```vue
<script setup lang="ts">
import { BaseButton, type BaseButtonVariant, type BaseColour, type BaseSize } from '@curlytail/pegboard'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: BaseButtonVariant[] = ['solid', 'outline', 'soft', 'subtle', 'ghost', 'link']
const COLOURS: BaseColour[] = ['neutral', 'primary', 'error']
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
</script>

<template>
  <SpecimenSheet>
    <SpecimenGrid label="Variants and colours" :rows="VARIANTS" :columns="COLOURS">
      <template #default="{ row, column }"><BaseButton :variant="row" :color="column" label="Save" /></template>
    </SpecimenGrid>
    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }"><BaseButton :size="item" color="neutral" label="Save" /></template>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Disabled"><BaseButton disabled label="Save" /></SpecimenItem>
      <SpecimenItem label="Loading"><BaseButton loading label="Save" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>
```

Every control on a sheet has a name a screen reader says (its label, or an `aria-label` when it's an icon alone). The
accessibility spec mounts every demo, and fails on one without. `test/page/serverRendering.spec.ts` renders every demo
and example in Node too, and fails on a part that reaches for `window` or `document` before it's mounted. So a part
measures or listens in `onMounted`.

Its card on the front page shows the demo itself, half size and not clickable, drawn as it scrolls near.

- A demo too big to read that small gives a `<Part>Preview.vue` beside it (`demos/base/BaseButtonsPreview.vue`): a few
  of its parts at their most typical, sized for a card (about 30rem by 18rem before it's halved).
- One listed `full` or `ownsKeys` is shown by its kind's icon until it has a preview. `ownsKeys` means it listens for
  keys on the window, so the playground leaves ⌘K and the zoom's keys to it.

What a component is, and each of its props, is said in a `docs` export (a `ComponentDocs`) in the `<Part>.docs.ts` in
its `scripts/`. Its props themselves (a `…Props` in its `.types.ts`) have no comments:

```ts
// FileDrop/scripts/FileDrop.docs.ts
import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Files dropped on it, or chosen with its button.',
  props: { label: 'What it says before its button.', busy: 'Takes no files while true.' },
  // models, events and slots too, where they need saying; and for the part a playground page is about:
  howItWorks: ['…'],
  tryIt: '…',
  usage: `<script setup lang="ts">
import { FileDrop } from '@curlytail/pegboard'

const take = (files: File[]) => console.log(files.map((file) => file.name))
</script>

<template>
  <FileDrop accept="image/*" multiple @files="take" />
</template>`,
}
```

Its `usage` is the few lines an app writes to use it, as a whole `.vue` file: its imports, its template with its
`v-model`, and the script it needs. It draws only the icons pegboard bundles (the icons spec reads it too). The About
tab shows it first, with a copy button, for each name its page is about, while the demo, on Code, is the full showcase.

Every part an app can import has a `usage`, and so does the first name of every entry in the catalogue (a function's
goes in its script's `docs`). `test/playground/usage.spec.ts` fails on one without. It compiles each, checks it imports
only what `vue` and pegboard's entries export and draws only what it imports, and type-checks them all with `vue-tsc`,
as an app's own files.

A function keeps its JSDoc description, and its types in its signature. A script's `docs` (a `ScriptDocs`) is keyed by
the function it's about (`export const docs: ScriptDocs = { useShortcuts: { howItWorks, tryIt, usage } }`). No part
imports its `.docs.ts` and no entry exports `docs`, so no build has them. The playground finds a part's by its file
name (`playground/lib/api.ts`).

The reference reads a component's `defineProps<…Props>()`: each member, `?` for optional, with the type found in its
`.types.ts` or `src/types/`. It reads its `withDefaults` too (a boolean with none is `false`, as Vue gives it), and
`defineModel<…>()` and `defineEmits<{ … }>()`. A prop that's a union of strings (`'buttons' | 'cycle' | 'menu'`) gets a
menu in the Props panel. So a props type stays flat, a member a line.

A part listed with `controls` in `playground/lib/catalogue.ts` (`{ of, values, choices?, model? }`) has a **Props**
panel too: the component live, a control for each prop simple enough to set by hand, and **Copy as code**
(`playground/lib/controls.ts`).

```bash
npm run dev                # the playground, on http://localhost:5420
npm run dev:pack           # the built entries, rebuilt on every change, for an app that uses dist/
npm test                   # the specs, and test/browser/'s in Chromium and WebKit (npx vp exec playwright install chromium webkit, once)
npm run test:shots         # every demo's screenshot against its baseline: before committing a change to how something looks
npm run test:shots:update  # the screenshot baselines, written again from what the demos draw now
npm run icons              # pegboard's Lucide icons, the docs and prose parts' and the playground's, as SVG
npm run size               # after npm run build: each entry's gzipped size against its budget
```

`test/` has a folder for each kind of part, and `features/<name>/` for each feature, as `src/` has (`page` and
`helpers` for the composables and functions of the docs' Page, `playground` for the playground's). What needs a real browser (a part
right-clicked, dragged, followed) is a spec in `test/browser/<kind>/`, in the same folders. It's mounted with
`mountInApp` (`test/browser/mount.ts`), inside `BaseApp`, and drawn with pegboard's stylesheet alone.

- `test/browser/accessibility.spec.ts` mounts every demo and every guide's example, and what they open. It fails on
  anything [axe-core](https://github.com/dequelabs/axe-core) finds serious or critical.
- `test/browser/base/direction.spec.ts` checks the parts right to left.

`test/browser/screenshots.spec.ts` draws every demo light and dark, 1280 wide and as tall as it is, in Chromium and
WebKit (one listed `full` fills a 1280 × 900 page). It compares each with its baseline in `test/screenshots/`
(`<Demo>-<scheme>-<browser>-<system>.png`), with animations and carets off, a fixed date, and the playground's icons.

- It runs in a project of its own (`screenshots`), headless and never scaled down, so it draws the same wherever it
  runs.
- It runs only when asked for. `npm test` (and `npx vp test`) runs `unit` and `browser`, and `npm run test:shots` runs
  the screenshots. So a copy without the baselines, or CI on another system, never fails on one missing.
- Run `npm run test:shots` before committing a change to how something looks. A picture that differs by more than 0.1%
  of its pixels fails, and what it drew and the difference go to `test-results/` (which git ignores).
- A change meant to change how a part looks takes `npm run test:shots:update` and its new baselines in the same commit.
  Look at each before committing.
- A demo with no baseline (a new one, or a system with none, as a Linux CI's) fails once, with its baseline written.

`npm run size` (`buildtools/check-size.ts`) reads `dist/` and prints each entry's gzipped size (its own file and every
chunk it imports) and `parts.css`'s. It checks them against `buildtools/size-budget.json` (in kB, about 10% over what
they were when set), and fails on one over its budget. One that grows for a reason worth it gets a new budget in the
same commit.
