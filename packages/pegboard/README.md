<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/pegboard.svg" width="176" height="176" alt="Curlytail Pegboard">

# @curlytail/pegboard

</div>

What an editor in Vue is made of, so each editor only says what it does. A studio, its plugins and a layout editor can
all be built from it; nothing in it knows which app it's in. Every part is drawn with its own base parts (below), whose
accessible behaviour is [Reka UI](https://reka-ui.com)'s (and its drawer [vaul-vue](https://github.com/unovue/vaul-vue)'s),
under its own stylesheet: it needs no component library and no CSS framework.

| Entry                           | What it is                                                                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `@curlytail/pegboard`           | The parts below: base parts, the shell, fields, overlays, feedback, panels, the canvas, the AI, dashboards, data, charts.           |
| `@curlytail/pegboard/drag`      | Drag and drop over Pragmatic drag and drop ([`src/features/drag`](src/features/drag/README.md)).                                    |
| `@curlytail/pegboard/docks`     | Dockable panels, dragged between sides, floated, remembered ([`src/features/docks`](src/features/docks/README.md)).                 |
| `@curlytail/pegboard/tree`      | A tree of layers, and the breadcrumbs to what's selected ([`src/features/tree`](src/features/tree/README.md)).                      |
| `@curlytail/pegboard/devices`   | A page on a phone or a tablet, and a grip that resizes it ([`src/features/devices`](src/features/devices/README.md)).               |
| `@curlytail/pegboard/tour`      | A guided tour over the real interface, each step setting up what it points at ([`src/features/tour`](src/features/tour/README.md)). |
| `@curlytail/pegboard/style.css` | The look, below: its tokens, and the page reset `BaseApp` draws in (`src/styles/`).                                                 |

## TypeScript

Pegboard is written in TypeScript, and each entry ships its declarations beside it (`dist/<entry>.d.mts`, in its
`exports`' `types`), with the types its parts take and give:

```ts
import { NumberField, type NumberFieldProps, type Shortcut } from '@curlytail/pegboard'
import { useDocks, type DockPanel } from '@curlytail/pegboard/docks'
```

A part's own types (its `…Props`, `NumberFieldProps`; its events, its slots, its `ui`'s parts, the items it takes) are
in the `<Part>.types.ts` in its folder's `scripts/` ([Writing a part](#writing-a-part)), and a piece only its parent
draws types its own inline. What several parts share is in `src/types/`: a file for each kind of part that shares any
(`base.ts`, `fields.ts`, …; sizes, colours, a menu's items) and each feature (`docks.ts`, `tree.ts`, …), and `keys.ts` (shortcuts and
commands), `page.ts` (the theme and page changes), `labels.ts`, `docs.ts` (what a `docs` export holds), `style.d.ts`
(for `style.css`) and `vite-env.d.ts`. Each entry exports them all, wherever they're declared. In `src/`, everything,
types too, is imported by a relative path, since an app may read pegboard's source (its `source` export condition), where an alias would mean the app's own folder; only `test/` imports by `@/` (`src/`).

`npm run check` checks the types too: `vp check` the scripts, `vue-tsc` the components.

## The look

`@curlytail/pegboard/style.css`, imported once by an app (after its own CSS framework's, if it has one), which then
wraps pegboard's parts in `BaseApp` (below) and has nothing more to do. The parts' own styles come with them: each
component's from its source, and the built entries import theirs (`dist/parts.css`) themselves.

It's `src/styles/index.css`, which imports the rest of `src/styles/` in the order they cascade, a file each:

| File          | What's in it                                                                                                                                  |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `schemes.css` | The colours and lifts each scheme declares again (`.light`, `.dark`), and the hairline shadows.                                               |
| `tokens.css`  | The tokens the same in every scheme: type, corners, speeds, layers, the size scale, dense.                                                    |
| `reset.css`   | The page reset inside `BaseApp`'s root (in the `base` layer), its scheme for pegboard's parts, and the page's on `<html>`.                    |
| `shared.css`  | The classes parts and apps share: `.editor-label`, `.editor-fields`, `.editor-stage`, `.editor-page`, `.editor-bar`, `.editor-directional`, … |
| `motion.css`  | The keyframes the base parts come and go by, a page change's timing, and less motion when asked.                                              |
| `states.css`  | What scripts put on any element: a name you drag (`scrub`), a lifted drag, a tour's step.                                                     |

- **Tokens**: one semantic set, light and dark (`--editor-*`, below): a stage, the surface on it, a field a
  step off the surface, a hairline border, three greys of text, ink and blue; corners, shadows, sizes, speeds and
  layers. Each part reads the same token for the same role, so an app themes pegboard by setting tokens.
- **A page reset**: `BaseApp`'s root (`.editor-app`) resets everything inside it, as Tailwind's preflight does, the
  app's own markup too (margins, borders, lists, headings, buttons and fields drawn plain), so the parts draw the same
  over an app with a reset or with none. Wrap the page, or the part of it drawn with pegboard; what's outside is left
  as it is. It's in the `base` layer, which Tailwind v4 declares below its `components` and `utilities` (`@layer theme,
  base, components, utilities`), so any utility wins over it; in an app without Tailwind, any unlayered rule of the
  app's wins. The base parts' own styles are in `:where()`, so any class an app or a part gives one wins too. The root
  takes the font and the text colour; the page's background is the app's. Less motion, below, is only inside it too.
- **One rule per colour**: blue is what's selected, ink (black, or white in the dark) is the one
  thing to do, teal is the AI and nothing else (`--editor-ai`, which a host may set), amber what changed, green what's live.
- **Words that read**: text is muted grey or darker, 4.5:1 or more on the surfaces and fields (WCAG AA), as is a
  placeholder (`--editor-placeholder`), and each colour (`--editor-primary`, `-info`, `-success`, `-warning`, `-error`)
  on them and on its own 10% and 15% tints over them (a warning's mixed from `--editor-warning-fill`), in light and
  dark; the dimmed grey is for icons and lines. A disabled part says so (`disabled`, or `aria-disabled` on one that
  isn't a control), as it's faded.
- **Sizes in rem**, so an editor grows with the reader's text size; px only for hairlines, shadows
  and transforms.
- Tooltips (in ink) and popovers as surfaces, and the scheme (`.light`, `.dark`), only pegboard's own, inside
  `BaseApp`'s root: an app's own menus, popovers and tooltips are left as they are, unless the app opens them there too
  (`BaseApp`'s slot gives `portal`, and `usePortalTarget` the same inside it), to stack with pegboard's and look like
  them. Pegboard's menus draw themselves as surfaces wherever they open. Dense fields (`.editor-fields`); a small
  capitals label (`.editor-label`); things growing in from where they're anchored.
- **On a phone, what opens comes up from the bottom**: under 640px (`useNarrowScreen`), every menu, popover and dialog
  pegboard opens is an `EditorSheet`, titled, in rows big enough for a finger: `BaseDropdownMenu` and every menu on
  it (`ThemeButton`, `EditorChoice`'s, a `UserItem`'s), `DashboardSwitcher`, the tab bar's More, `ContextMenu`,
  `BarPopover`, `EditorModal` and the pickers. A menu in a form that should stay small says `sheet: 'never'`;
  `BaseSelect` and `BaseCombobox` are fields, and open where they are.
- **Right to left, too**: `BaseApp`'s `dir` (`ltr` or `rtl`; the page's `<html dir>` when it isn't given one) is its
  root's, and Reka UI's, so everything inside it reads right to left: every part is laid out by its start and end
  (logical properties), a submenu opens toward the start, the arrows step the way they point (tabs, a split pane's
  handle, a slider, a tree, a breadcrumb's path, an icon grid), and an icon that points along the line (a next page's
  chevron, a breadcrumb's separator, a submenu's) is mirrored (`.editor-directional`, for an app's own too). A side an
  app names (the docks', a dashboard's sidebar, a slideover's, a drawer's, the toasts' corner) is `start` or `end`, as
  the line of text runs: the left and the right left to right, the other way round right to left. A floating part's
  `side` (a popover's, a tooltip's, a tour card's) is Reka UI's, `left` or `right` as drawn either way. What's drawn
  in a picture's own space stays as it is: the canvas, its rulers and selection, a chart's axes, a device's frame, a
  colour's and a gradient's bars, and code.
- **Less motion, when asked**: for a reader who's asked for it (`prefers-reduced-motion: reduce`), everything pegboard
  animates is instant (a sheet sliding up, the docks' sheet turning to another panel, a drop zone's highlight, a lift, a
  selection gliding) or a plain fade (`spawnFrom`, `returnTo`); a morph and a page change happen at once, and a tour
  scrolls to its step without gliding.
- Components style themselves in their own scoped sheet, `styles/<Part>.css` in each one's folder, with named classes,
  not utility classes ([Writing a part](#writing-a-part)).

### Tokens

Colours, declared again by each scheme (`.light`, `.dark`), so a part marked `.dark` inside a light
page is dark:

| Token                                                                     | What it is                                                                                                               |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--editor-stage`, `--editor-dot`                                          | The canvas behind everything, and its dots.                                                                              |
| `--editor-page`, `--editor-page-line`                                     | An app's own pages (a home, a list), lighter than the stage, and their faint grid (`.editor-page`).                      |
| `--editor-surface`                                                        | A bar's, a panel's, a menu's, a popover's, a dialog's, a card's background; an outline field's.                          |
| `--editor-field`, `--editor-field-hover`                                  | A step off the surface: a field, a hovered row, a soft button; and a step further, hovered.                              |
| `--editor-border`, `--editor-border-strong`                               | The hairline round and between things; the stronger one round an outline control.                                        |
| `--editor-border-control`                                                 | The edge of a checkbox or a radio, empty until it's on: 3:1 on the surfaces and fields.                                  |
| `--editor-text`, `--editor-text-muted`, `--editor-text-dimmed`            | Words; quieter words (4.5:1 on the surfaces and fields); icons and lines, not words.                                     |
| `--editor-placeholder`                                                    | What a field says while it's empty (an input's, a select's, a combobox's): 4.5:1 on the fields, hovered too.             |
| `--editor-inverted`, `--editor-text-inverted`                             | Ink: a solid neutral button, a tooltip, the neutral focus ring; and what's written on ink or a colour.                   |
| `--editor-primary`, `--editor-primary-soft`                               | Blue, what's selected; and it faint, behind what's selected. An app's own accent is `BaseApp`'s `accent`.                |
| `--editor-info`, `--editor-success`, `--editor-warning`, `--editor-error` | The other colours a part is given (`color`): words in each, and in blue, read 4.5:1 on its 10% and 15% tints.            |
| `--editor-warning-fill`                                                   | The amber a warning's tints are mixed from (a soft badge, an alert): lighter than its words, so they read amber.         |
| `--editor-chart-1` … `--editor-chart-6`                                   | A chart’s series, in that order, never cycled: graphics at 3:1 on the surfaces and fields.                               |
| `--editor-lift`, `--editor-lift-lg`                                       | How far a bar or panel is lifted off the stage; how far what floats is (the prompt, a lifted card).                      |
| `--editor-shadow`, `--editor-shadow-lg`                                   | A hairline round each: a bar's or panel's shadow, and what floats'.                                                      |
| `--editor-shadow-overlay`                                                 | What opens over the page (a popover, a menu, a select's list, a modal): `--editor-shadow-drop` with a hairline round it. |

The same in every scheme:

| Token                                                                                 | What it is                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--editor-ai`                                                                         | The AI's teal (a host may set it).                                                                                                                                                                                             |
| `--editor-text-on-ai`                                                                 | What's written on the AI's teal: white, in either scheme.                                                                                                                                                                      |
| `--editor-font-sans`, `--editor-font-mono`                                            | The type, and the type of code, keys and numbers.                                                                                                                                                                              |
| `--editor-shadow-drop`, `--editor-shadow-tooltip`                                     | The shadow under what opens over the page; a tooltip's.                                                                                                                                                                        |
| `--editor-radius-base`                                                                | The corner every control's is a step of: a chip's, 5px.                                                                                                                                                                        |
| `--editor-radius-key`, `-tooltip`, `-control`, `-card`                                | Its steps: a key's (× 1.2), a tooltip's (× 1.3), a control's (× 1.5), a card's, a dialog's, a toast's (× 2).                                                                                                                   |
| `--editor-radius-surface`                                                             | A bar's, a panel's, a menu's, a popover's corner: 12px.                                                                                                                                                                        |
| `--editor-size-<xs…xl>-height`, `-padding-block`, `-padding-inline`, `-gap`           | The size scale every control reads by its `size`: 24, 28, 32, 36 and 40px tall, from its padding and its line.                                                                                                                 |
| `--editor-size-<xs…xl>-font-size`, `-line-height`, `-icon-size`, `-font-size-touch`   | Its text and line, its icon, and a field's text under 48rem wide (larger, so a phone doesn't zoom into it).                                                                                                                    |
| `--editor-heading-font-size`, `--editor-heading-line-height`                          | A number that matters on a page (`StatTile`): 24px on a 32px line.                                                                                                                                                             |
| `--editor-dense-height`, `-radius`, `-font-size`, `-button-size`, `-icon-size`        | Dense, as an inspector's fields are: 24px tall, 6px corners, 11.5px text, 22px icon buttons with 12px icons.                                                                                                                   |
| `--editor-disabled-opacity`                                                           | How faint a disabled control is.                                                                                                                                                                                               |
| `--editor-checker`                                                                    | The checks a colour with transparency is drawn over.                                                                                                                                                                           |
| `--editor-stage-grid`, `--editor-stage-dot-size`                                      | How far apart the stage's dots are (18px), and how big each is (`.editor-stage`).                                                                                                                                              |
| `--editor-page-grid`                                                                  | How far apart the page's grid lines are (3rem, `.editor-page`).                                                                                                                                                                |
| `--editor-duration-fast`, `--editor-duration`, `--editor-duration-slow`               | How long things move: what pops open (100ms), a hover's colour (150ms), what slides or fades (200ms).                                                                                                                          |
| `--editor-ease`, `-ease-out`, `-ease-in-out`, `-spring`, `-bounce`                    | How they move.                                                                                                                                                                                                                 |
| `--editor-z-raised`, `-floating`, `-drag`, `-overlay`, `-popover`, `-alert`, `-toast` | What stacks over what: a hint over the canvas (10), a floating panel (20), a drop line over the page (40), dialogs and drawers (50), what opens from a trigger (50, so in a dialog too), a failed save (60), the toasts (100). |

Set by a context, unset otherwise (each field falls back to its own size's): `--editor-field-height`,
`-radius`, `-font-size`, `-soft-background`, `-soft-hover-background` (every text field, a select and a combobox;
the soft ones' fill), and `--editor-field-button-size`, `-padding`, `-icon-size`, `-color`, `-hover-color` (a button
that's an icon alone). `.editor-fields` sets them to the dense ones, and its text to the dense size (a label's), so a
field made later is dense in it too:

```css
.editor-fields {
  --editor-field-height: var(--editor-dense-height);
  --editor-field-radius: var(--editor-dense-radius);
  /* … */
}
```

A script that waits on a move (a toast sliding away) reads `DURATION_SLOW` (`src/utils/durations.ts`), the same as
`--editor-duration-slow`: an app that changes it changes how parts move, not how long they wait. What can wait on the
move itself does: a combobox empties its search once its list has gone, however long its closing took.

The theme (`usePageScheme`, `useThemeMenu`, `ThemeButton`) is light or dark: VueUse's `useColorMode` (`dark` on
`<html>`, kept under `vueuse-color-scheme`), made the first time a part asks, so a page that never offers a theme
keeps its own scheme. The `<html>` it marks is drawn in it by the browser too (`color-scheme`): its scrollbars and
overscroll.

A part's own look past the tokens is its custom properties (`--base-button-height`), each listed in its reference:
set one on the part, or on anything around it, and every part of that kind inside takes it
(`.my-toolbar { --base-button-height: 1.75rem }`).

### Interop

Pegboard reads only its own tokens. An app with a theme of its own maps its tokens onto pegboard's, once, where it
wraps pegboard in `BaseApp`; a Nuxt UI app, say:

```css
.editor-app {
  --editor-surface: var(--ui-bg);
  --editor-field: var(--ui-bg-elevated);
  --editor-field-hover: var(--ui-bg-accented);
  --editor-inverted: var(--ui-bg-inverted);
  --editor-border: var(--ui-border);
  --editor-border-strong: var(--ui-border-accented);
  --editor-text: var(--ui-text-highlighted);
  --editor-text-muted: var(--ui-text-muted);
  --editor-text-dimmed: var(--ui-text-dimmed);
  --editor-text-inverted: var(--ui-text-inverted);
  --editor-primary: var(--ui-primary);
  --editor-radius-base: var(--ui-radius);
}
```

Its own overlays open beside pegboard's, inside the reset, when given `BaseApp`'s `portal` (`<BaseApp v-slot="{
portal }"><UApp :portal="portal">`).

## The parts

`src/` is its `index.ts` and six folders, by what a file is:

| Folder                   | What's in it                                                                                                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/<kind>/` | Only components, in a folder by what each is for, as the playground's sidebar groups them; each part in a folder named for it, its sheets in `styles/`, its docs, types and helpers in `scripts/` ([Writing a part](#writing-a-part)). |
| `src/composables/`       | Every `use…`, a file each, named for its main one, with the functions it's made of (`useZoom.ts`; `useFitLevel.ts`, with `overlapping` and `offEdge`).                                                                                 |
| `src/utils/`             | Plain functions, each used on its own or by several parts (`formatWhen.ts`, `snap.ts`, `slugify.ts`).                                                                                                                                  |
| `src/features/<name>/`   | The other entries (`drag`, `docks`, `tree`, `devices`, `tour`), a folder each, laid out as below.                                                                                                                                      |
| `src/types/`             | The types, above.                                                                                                                                                                                                                      |
| `src/styles/`            | The global stylesheet, `style.css`'s files ([The look](#the-look)).                                                                                                                                                                    |

A feature's folder is laid out the same way inside: its `index.ts`, its parts in `components/`, and its composables
and plain functions in `scripts/`.

Each part's own files say the rest (its `docs`, its typed props, its JSDoc), and the playground shows it.
The tables below are by kind, whichever folder a part is in.

A part's name says what it is: `Base*` is a primitive every other part is drawn with (a button, a menu, a field);
`Editor*` is the editor's own shell (a surface, a pill, a panel's head, a toolbar); every other part is named for
what it is (`NumberField`, `ColourSwatch`, `LayerTree`).

### Base (`components/base`)

What every other part is drawn with: Reka UI's behaviour (focus, keys, placement, what a screen reader hears), and
vaul-vue's drawer, under pegboard's tokens. Each marks its parts with `data-slot`s (`base`,
`leadingIcon`, `content`, `item`) and its look with data attributes (`data-color`, `data-variant`). A toolbar, a
panel's head or dense fields size and quiet the parts in them by setting their custom properties (`cssVariables` in
each one's reference).

| Part                                         | What it is                                                                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `BaseButton`, `BaseIcon`                     | A button in a colour, a variant and a size, or a link drawn as one; an icon, by name.                                    |
| `BaseKbd`, `BaseBadge`, `BaseSkeleton`       | A key as the keyboard shows it (`keyLabel`); a small label, or a quiet pill of a state; a shape while it loads, pulsing. |
| `BaseSeparator`, `BaseAlert`                 | A line between parts, across or upright; a note that stands out from the page.                                           |
| `BaseCaption`, `BaseVisuallyHidden`          | Small, quiet words about what they're under; words a screen reader says and the page hides.                              |
| `BaseTooltip`, `BasePopover`                 | A name and its keys for what's pointed at; a surface opened by a trigger, or at a point.                                 |
| `BaseDropdownMenu`                           | A menu of items, in groups, ticked or one of several, with submenus.                                                     |
| `BaseMenubar`                                | File, Edit and View: a bar of menus, each with a dropdown menu's items.                                                  |
| `BaseModal`, `BaseDrawer`, `BaseSlideover`   | A dialog over the page; a sheet dragged from an edge, to snap points; a panel at a side.                                 |
| `BaseInput`, `BaseTextarea`, `BaseFormField` | A line; lines that grow; the label, description and error a field is named by, over it or beside it.                     |
| `useFormField`, `provideFormField`           | The form field a control is in, for an app's own control to join; or the app's own field.                                |
| `BaseInputNumber`                            | A number typed in, or stepped with − and + at its ends.                                                                  |
| `BaseSlider`                                 | A value along a track, a thumb for each of its values.                                                                   |
| `BaseSelect`, `BaseCombobox`                 | One of a list, from a button; or one or several, from a list searched as it's typed.                                     |
| `BaseSwitch`, `BaseCheckbox`                 | A setting on or off; a box ticked, or part-ticked, each with its label.                                                  |
| `BaseRadioGroup`                             | One of a few choices, as dots or as cards, each with its label and description.                                          |
| `BaseTabs`                                   | Panels one at a time, chosen by their tabs: filled on a track, or underlined.                                            |
| `BaseSplitPanes`                             | Panes resized by the handles between them, folded away, their sizes remembered.                                          |
| `BaseToaster`, `useToaster`                  | Toasts from anywhere in a `BaseApp`, and where they show.                                                                |
| `BaseEmpty`                                  | What a place says with nothing in it, and what to do about it.                                                           |
| `BaseProgress`, `BaseSpinner`                | How far something has got, or a bar that moves; a ring turning while a place waits.                                      |
| `BaseApp`, `useLabels`, `fillLabel`          | What an app wraps pegboard's parts in: the reset's root, the toaster, the words they say, filled in, its accent.         |
| `usePortalTarget`                            | Where pegboard's parts open, for an app's own overlays to open there too.                                                |
| `BaseCommandPalette`                         | Commands searched as they're typed, near matches too (Fuse), in groups.                                                  |
| `BaseAvatar`, `BaseAvatarGroup`              | Someone as a round picture, their initials or an icon; several overlapping, the rest counted.                            |
| `BaseBreadcrumb`                             | Where a page is, as the steps to it, each a link back, the last the page.                                                |
| `SiteIcon`                                   | A website's icon from its address, or an icon in its place when there's none or it fails.                                |

**Icons** are named as a class (`i-lucide-undo-2`) or with a colon (`lucide:undo-2`), and drawn by
[`@munsonlabs/sigil`](https://munsonlabs.pages.dev/sigil/)'s registry, offline: the Lucide icons pegboard's own parts
draw are bundled as SVG (written by `npm run icons` from `@iconify-icons/lucide`, only those it names) in its `lucide`
library, registered when `BaseIcon` loads and answered at once, so they're there on the first frame. An app:

- **adds a library of its own** with sigil's `register` (`register('brand', { icons: { mark: '<svg…>' } })`, or a
  `resolver` for a CDN), drawn as `i-brand-mark`; a library whose name has a hyphen (`simple-icons`) is found once
  it's registered.
- **adds Lucide icons beside pegboard's** with `addLucideIcons({ rocket: rocketSvg })` (an SVG by name, `import
  rocketSvg from 'lucide-static/icons/rocket.svg?raw'`, say), not with a `register('lucide', …)` of its own, which
  would take pegboard's library's place.
- **swaps any icon** with sigil's `override` (`override('x', mySvg, { library: 'lucide' })`): every one drawn follows,
  and `override('x', null, …)` puts it back.

A name nobody registered draws an empty 1em square and fetches nothing. For any Lucide icon from jsDelivr, the first
time it's drawn: `addLucideIcons(lucideFromCdn())`.

What an app installs: `vue` (3.5 or later), `reka-ui`, `@vueuse/core` and `@munsonlabs/sigil` are peers, one copy for
the app and pegboard (an app's `register` and `override` reach pegboard's icons through the one registry, and Reka
UI's providers, a tooltip's or a `ConfigProvider`, reach pegboard's parts only from the same copy); `vaul-vue`,
`fuse.js` and Pragmatic drag and drop are dependencies, installed with pegboard; the icons pegboard draws are in its
build.

### Shell (`components/shell`)

| Part                                                 | What it is                                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `EditorSurface`, `EditorPill`                        | A surface for a panel (`float` for what floats), and a pill for a floating toolbar.                                                   |
| `EditorPanelHead`, `EditorIconButton`                | A panel's head with its quiet `#actions`, and the small icon button they're made of.                                                  |
| `EditorBrand`                                        | An app's mark and name, first in its top bar; a link home when it's given one.                                                        |
| `StageFrame`                                         | The stage in a frame: a head (its name, its tools), the dotted stage, a foot.                                                         |
| `SectionMark`                                        | The mark between two parts of a page.                                                                                                 |
| `SectionPill`                                        | A section's name as a floating pill, its count in a chip, and a control at its end.                                                   |
| `PageTabs`                                           | Pages as tabs in a pill, the open one's highlight sliding to it; folding to a menu.                                                   |
| `ThemeButton`, `useThemeMenu`                        | Light or dark, from a button or as menu items, remembered in this browser.                                                            |
| `usePageScheme`                                      | The theme, `'light'` or `'dark'`: set it, or read it for widgets that follow it.                                                      |
| `ConfirmButton`, `useConfirmTwice`, `useConfirmItem` | A button that asks before it acts: the first click asks, the second does it; an icon alone in a tooltip; a menu item asking the same. |
| `BarPopover`                                         | A toolbar button that opens a popover above it.                                                                                       |
| `ContextMenu`                                        | The menu a right-click (or a held finger) opens, where it was clicked.                                                                |
| `ToolToggle`                                         | A toolbar's tools, one chosen, each by a click or its own key.                                                                        |
| `EditorToolbar`, `EditorToolbarButton`               | A pill of buttons that's one Tab stop, the arrows moving along it.                                                                    |
| `EditorToolbarToggles`, `EditorToolbarSeparator`     | A toolbar's toggles, one or several pressed; a line between its groups.                                                               |
| `CopyButton`                                         | A button that copies, and says so in place.                                                                                           |
| `DisabledReason`                                     | A control that's off, its tooltip saying why when it's pointed at or tabbed to.                                                       |
| `Entrance`                                           | How the top of a page comes in: a mark popping in, words rising after it; still for less motion.                                      |
| `PageHero`                                           | The top of a page that opens on its name: a mark popping in, a large title, a line, what goes below; its skeleton while it loads.     |
| `MarkTrail`                                          | An app's mark walking faintly behind what it's in, placed by shares of its box, so it stands off the page.                            |

### Fields (`components/fields`)

| Part                                               | What it is                                                                                                               |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `EditorChoice`, `EditorChoicesMenu`, `choiceItems` | One of a few options as buttons, a cycling button or a menu, an icon on its side where it's turned; several in one menu. |
| `EditorSegmented`                                  | A setting's options, one chosen, raised rather than blue, small or medium, or as icons alone where room is short.        |
| `EditorSection`                                    | An inspector's section: a label that folds it, a dot when something in it changed.                                       |
| `InspectorRow`                                     | An inspector's row: its label (dragged to change a number), the field, a reset, "Mixed".                                 |
| `NumberField`                                      | A number as design tools edit one: its label dragged, arrows, a unit or a sum typed.                                     |
| `SuggestInput`                                     | A field that takes anything typed and suggests from a list.                                                              |
| `AlignGrid`, `StepSlider`, `BoxSides`              | Where something sits on a 3×3; a value along named steps; margin and padding, a side each.                               |
| `ShadowEditor`, `GradientEditor`                   | A `box-shadow`, a layer each; a gradient, its stops dragged along a bar.                                                 |
| `ColourSwatch`, `ColourField`                      | A colour's swatch, or a field showing it, that opens a picker: swatches, recents, a pad.                                 |
| `LightDarkField`                                   | A colour for light and dark: one, or split into a `light-dark()` pair, each half picked on its own.                      |
| `FontPicker`                                       | A font family picked from a list, each font shown in itself.                                                             |
| `IconPicker`, `IconTile`, `searchIcons`            | An icon picked from a grid searched by name and tag.                                                                     |
| `ImagePicker`, `ImageTile`                         | An image's address picked from a grid of them, or uploaded.                                                              |
| `FileDrop`                                         | Files dropped on it or chosen, only those it accepts.                                                                    |

### Overlays (`components/overlays`)

| Part                                                    | What it is                                                                         |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `EditorModal`                                           | A dialog: a form for its body, Cancel beside the one thing to do.                  |
| `EditorSheet`                                           | A sheet from the bottom, in front of the page or beside it.                        |
| `NameIdModal`                                           | A dialog making something with a name and an id that follows it (`slugify`).       |
| `useShortcuts`, `matches`, `shortcutGroups`, `isTyping` | An editor's keys, on the window: not while someone types, nor Escape a menu takes. |
| `ShortcutsSheet`, `useKeyBindings`, `keysFromEvent`     | Every shortcut in a dialog, each rebindable, the keys kept in this browser.        |
| `CommandPalette`, `closeThenRun`                        | Every command, searched (⌘K), each run once the palette has closed.                |

### Feedback (`components/feedback`)

| Part                                                        | What it is                                                                                                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `useNotify`, `useCopy`                                      | Toasts: done, failed, undoable; and copying said with one.                                                                                 |
| `formatWhen`, `formatDuration`, `useElapsed`, `formatBytes` | When something happened; how long it took, ticking while it runs; how big a file is.                                                       |
| `lightDarkParts`, `toggleLightDark`, `setLightDarkHalf`     | CSS's `light-dark(light, dark)`: its halves, one colour split into both or back to one, and a half changed.                                |
| `EditorSkeleton`, `CardGridSkeleton`                        | A page's shape while it loads, so nothing moves when it arrives: an editor's bars round what it edits (`#body`); a grid of cards.          |
| `LoadError`                                                 | Why a page has nothing to show, with Try again.                                                                                            |
| `StatusDot`                                                 | How something is, as a dot in its colour: a halo round it, or breathing; alone, or with its words.                                         |
| `StatusCard`                                                | How one step of something is, tinted its colour: its name by a dot, a big line, a line more, what to do next; its skeleton while it loads. |
| `StatusRow`                                                 | One thing in a list and how it is: its dot, name, address, note, why it failed, and its actions.                                           |
| `IssueList`                                                 | Errors and warnings, each picked to show where it is.                                                                                      |
| `useSynced`, `SaveProblem`                                  | A value saved a moment after each change, and what to say when a save fails.                                                               |

### Panels (`components/panels`)

| Part                        | What it is                                                                   |
| --------------------------- | ---------------------------------------------------------------------------- |
| `InsertPanel`               | What can be put on a canvas, by group, a tile each, dragged or clicked in.   |
| `TokensEditor`, `tokenKind` | A theme's tokens changed over its own values, each with the field that fits. |
| `useHistory`                | An undo history of labelled steps, gone back and forth along.                |
| `undoControls`              | Undo and redo from any history, as shortcuts, menu items and buttons.        |
| `UndoHistory`               | A history's steps, listed, any one picked to go to it.                       |
| `VersionHistory`            | Saved versions to look back over, one picked to restore.                     |

Docks, the layer tree, dragging, devices and the tour are features, entries of their own (above).

### Canvas (`components/canvas`)

| Part                                                          | What it is                                                                                                                                                                                   |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useCanvasView`                                               | Pinch or ⌘-wheel to zoom about the point under the pointer, Space and drag to pan, the scale that fits (the room it leaves round them a getter, refitting as a panel opens over the canvas). |
| `useZoom`, `ZOOMS`                                            | How big a canvas draws, stepped, with its shortcuts and buttons.                                                                                                                             |
| `useFitLevel`, `overlapping`, `offEdge`                       | How far floating bars fold up to fit the window.                                                                                                                                             |
| `SelectionFrame`                                              | The selection's outline with handles, its label and size.                                                                                                                                    |
| `CanvasRulers`, `rulerTicks`, `guidesAfterDrag`, `RULER_SIZE` | Rulers and the guides dragged out of them.                                                                                                                                                   |
| `snap`, `snapRect`                                            | A value or a rect pulled onto guides and other rects.                                                                                                                                        |
| `CanvasFrame`                                                 | One frame on a canvas, its tag over it at screen size whatever the zoom (`--canvas-scale`), light or dark whatever the page's, the one being edited drawn out.                               |
| `CanvasHint`                                                  | A line over the canvas saying where an edit goes now.                                                                                                                                        |
| `CanvasPlaceholder`                                           | A dashed box where something drew nothing, naming it and saying why, so it can be picked.                                                                                                    |
| `drawWhenNear`, `useNear`                                     | Drawing what's near the screen first, the rest when the page is idle.                                                                                                                        |

### AI (`components/ai`)

| Part                | What it is                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `AiMark`            | The AI's mark: a sparkle, white on its teal.                                                                      |
| `AiOrb`             | The AI there with you: a ring in its teal, turning quickly while it thinks.                                       |
| `PromptField`       | A request to the AI, as a card or inside a surface; its skeleton, as tall, while what asks loads.                 |
| `PromptStarters`    | What to start from under it: a card each, its icon tinted, its title and a line; their skeletons while they load. |
| `PromptSuggestions` | Things to ask, as pills under it.                                                                                 |
| `PromptThread`      | What's been asked and how each went: its steps as they go, how long it took, and its note.                        |
| `AiRing`            | A hairline around a request that turns to the AI's colours while it's focused.                                    |

### Dashboard (`components/dashboard`)

An app's frame. `DashboardGroup` measures its own width, so under 640px (`narrowBelow`) it's a phone's wherever it's
drawn, and keeps its sidebar's width and fold and its panels' widths in this browser (`storageKey`, `persistent`).

Its `variant` is how its parts sit, read by each of them. `floating`, the default, is pegboard's own look, as the
playground's panels are: the stage behind, the sidebar and each panel a rounded surface on it (`EditorSurface`'s
corner, hairline and lift) a gap apart, the resize handles in the gaps, a navbar the panel's head with no line under
it, a toolbar's ends pills (`.editor-pill`), and the cards and stat tiles in a panel `subtle`, filled, with no line
round them (`provideCardVariant`, which an app's own container can give too); a toolbar in a panel is a plain row, the
panel its surface, and only one on the stage is in pills. A page in a panel starts with a `DashboardPageHeader`, its
title large and what acts on the page at its end. A `DashboardNavbar` put in the group
rather than a panel is the bar along its top, over the sidebar and the panels: floating, two pills on the stage as the
playground's own are, the switcher, fold button and title in one, what acts and who's signed in (a `UserItem`, its
avatar alone there) in the other. Folded, the sidebar is a slim panel; on a phone its rail is a pill floating down the
side, as its tabs float along the bottom. `inset` puts the sidebar flush on the stage with the page one raised surface
beside it; `flush` is one surface cut by hairlines. A sidebar may have its own `variant`.

| Part                                           | What it is                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `DashboardGroup`                               | The frame, the whole height it's given: a sidebar and panels side by side, remembered.          |
| `DashboardSidebar`, `DashboardSidebarCollapse` | A sidebar never closed: resized, folded to an icon rail; on a phone, the rail or a bar of tabs. |
| `DashboardNav`                                 | Where it goes, on Reka UI's navigation menu: the current marked, badges, headings, groups.      |
| `DashboardPanel`                               | A column: a head, a body that scrolls, a foot; resized from its edge, remembered.               |
| `DashboardNavbar`, `DashboardToolbar`          | A head bar, its title an `h1`, the fold button: a panel's, or pills over all; a bar of filters. |
| `DashboardPageHeader`                          | A page's title, large, a quieter part after it, a line under it, its actions at its end.        |
| `DashboardSwitcher`                            | The workspace shown and the others, logo, name and a line each; the logo alone in a rail.       |
| `UserItem`                                     | Someone as a line: avatar, name, a line under it, or the button to their menu.                  |

### Data (`components/data`)

| Part                     | What it is                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DataTable`, `sortRows`  | Rows under their headings: sorted, ticked, opened to show more, loading, empty, under sticky heads.                                                                                  |
| `Pagination`             | Which page of a list is shown, and the others to go to, numbered or compact.                                                                                                         |
| `Card`                   | A part of a page with a heading (an icon in a tile before it), quiet buttons at its end, a body and a footer; raised, or picked.                                                     |
| `PreviewCard`, `AddCard` | Something drawn small on a stage as a card (a widget, a layout), its name opening it (or `plain`, only to look at), its status, actions and ⋯ menu; and the card that makes another. |
| `CardGrid`               | Cards in a grid that fits the screen: one column on a phone, two from 640px, `columns` from 1024px.                                                                                  |
| `StatTile`, `StatGrid`   | A number that matters, how it changed (a soft badge, said as a sentence), a chart under or beside it; a row of them, apart or joined in one panel.                                   |
| `DescriptionList`        | Terms and their values, a row each or in columns.                                                                                                                                    |
| `LineDiff`               | Two texts line by line, what's gone and what's new, the rest folded round each change.                                                                                               |

### Charts (`components/charts`)

Plain SVG, no chart library, sized by their box as it changes, their series in `--editor-chart-1` to `-6`. A bar or
line chart is an image to a screen reader, named by a summary, with a table of its values hidden beside it; pointed
at, or focused and arrowed through, it shows each category's values in a tooltip and says them aloud.

| Part                            | What it is                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| `Sparkline`                     | A trend as a line or an area, no axes, for a stat tile or a row: quiet unless labelled.      |
| `BarChart`                      | Amounts by category, up or across, one series or several, grouped or stacked, solid or soft. |
| `LineChart`                     | A change along categories or numbers, a line (and an area) for each series, with gaps.       |
| `ChartLegend`                   | A chart's series, each beside its colour.                                                    |
| `niceTicks`, `formatChartValue` | An axis's round numbers; a value in full under 10,000, compact from there.                   |

### Page (no components: `composables`, `utils`)

| Part                                                                      | What it is                                                                    |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `morph`, `spawnFrom`, `returnTo`, `prefersReducedMotion`, `canTransition` | Motion, and none for a reader who's asked for less.                           |
| `transitionPages`, `afterPageChange`, `glideName`                         | Each page change of a Vue Router as a view transition, and what glides in it. |
| `holdPage`, `pageHeld`                                                    | Holding the page while leaving it would lose something.                       |
| `useNarrowScreen`, `NARROW_BELOW`                                         | Whether the screen is a phone's (below 640px).                                |
| `useStored`                                                               | A ref kept in this browser's localStorage, as JSON.                           |
| `useBoxSize`                                                              | The room inside an element, as soon as it's mounted, then as it changes.      |
| `useAction`                                                               | Something a button starts that takes a while.                                 |
| `usePending`                                                              | Names waiting on something, until it changes.                                 |
| `slugify`                                                                 | A name as an id (`Café Menu!` is `cafe-menu`).                                |
| `download`                                                                | Text saved as a file.                                                         |

An editor's shell, put together:

```vue
<script setup>
import '@curlytail/pegboard/style.css'
import { BaseApp, BaseButton, EditorPanelHead, EditorPill, EditorSurface, ThemeButton } from '@curlytail/pegboard'
</script>

<template>
  <BaseApp>
    <EditorPill class="toolbar">
      <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
      <ThemeButton />
    </EditorPill>
    <EditorSurface as="aside" class="layers">
      <EditorPanelHead icon="i-lucide-layers" label="Layers" />
    </EditorSurface>
  </BaseApp>
</template>
```

An app wraps its page, or the part of it drawn with pegboard, in `BaseApp`, once. It renders a root,
`<div class="editor-app">`, drawn as no box of its own (`display: contents`), so it takes no part in the app's layout
and what's fixed inside it is placed against the window. Pegboard's page reset and font reach everything inside it,
the app's own markup too, and nowhere else, and every base part that opens over the page (a popover, a menu, a
tooltip, a modal, a drawer, the toasts; the command palette and the context menu, which are drawn in them) opens at
its end (`.editor-app-portals`, given to each one's Reka UI portal as its `to`, and to an app's own by
`usePortalTarget`), inside the reset. A part drawn outside a `BaseApp` still works, but isn't reset, and opens where
Reka UI's `ConfigProvider` says (`teleportTo`), or at the end of `body`.

Each `BaseApp` keeps what the parts inside it share: its toasts (`useToaster`, and so `useNotify`) and the words the
parts say (`useLabels`), so two on a page, or two requests on a server, keep theirs apart. Called outside a component, `useToaster` is the last `BaseApp` mounted's. Without a `BaseApp`, the
page has one of each, and a `BaseToaster` drawn beside the parts shows their toasts.

Which way its text runs is `BaseApp`'s `dir` (`<BaseApp dir="rtl">`), given to Reka UI's `ConfigProvider` too, so its
parts' keys and sides follow it ([The look](#the-look)); left out, it's the page's `<html dir>`, read once it's mounted.

An app's own colour for what's selected and in focus is `BaseApp`'s `accent` (`<BaseApp accent="#0f766e">`), in place
of pegboard's blue: each scheme draws it as it is where it reads at 4.5:1 (on the surfaces and fields, on its 10% and
15% tints over them, and under the words written on it), else a shade darker in light and lighter in dark until it
does, with its faint tint (`--editor-primary-soft`) from that shade. Pegboard sets both tokens on its root, each a
`light-dark()` of the two shades, so the parts inside take the one for the scheme they're drawn in.

The words pegboard's parts say themselves (a close button's name, a placeholder) are English unless `BaseApp`'s
`labels` says otherwise, any of them by key (`<BaseApp :labels="{ close: 'Fermer' }">`), and a part's own prop for
the same words wins over it. A part reads them with `useLabels()`, and so can an app's own.

## Writing a part

How a component in pegboard is laid out and styled, so any app can theme it and any part can be read like the rest.
`BaseButton`, `BaseInput` and the menu (`BaseDropdownMenu/`, its `BaseMenuContent.vue`) are written this way: copy them.

Every part is a folder named for it, a part of one file too, each concern in a file of its own. Only `.vue` files are
at its top; its sheets are in `styles/`, its scripts in `scripts/`, and a part with none of one has no such folder:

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
- **A piece it's made of** lives in its folder, a `.vue` with its sheet in `styles/`, and has a `.docs.ts` only if it's
  documented on its own. A piece several parts draw is a part of its own (`BaseDialogHeading`).
- **Its types** are imported from its `.types.ts`, and exported by the entry it's in (`export type * from …`), as
  every type is. What several parts share stays in `src/types/<kind>.ts`.
- **A feature** (`src/features/<name>/`) is its `index.ts`, its parts in `components/`, each in its folder as above,
  and its composables and plain functions in `scripts/`.

How it's styled:

- **Tokens first.** A colour, corner, shadow, size step, speed, easing or layer (`z-index`) an app might theme is an
  `--editor-*` token ([Tokens](#tokens)), never a literal, and the same role reads the same token in every part. A
  value written in more than one part becomes a token.
- **Its own custom properties are named for it**: `--base-<part>-<thing>` (`--base-button-height`,
  `--base-menu-item-tone`), never bare (`--tone`, `--focus`), so an app's own variables can't leak in.
  - **Public** ones are what an app or a context sets to change it. The part never declares them; it reads each with its
    own value as the fallback (`height: var(--base-button-height, auto)`), so one set on any element around it wins.
    Each is listed in its `docs` export, under `cssVariables`, and shown in its reference.
  - **Private** ones are its working values: its colour (`--base-button-tone`), what its tints are mixed from
    (`--base-button-fill`: the tone, but a warning's `--editor-warning-fill`), its focus ring (`--base-button-focus`),
    and its size step's values (`--base-button-step-gap: var(--editor-size-xs-gap)`), which its `data-size` rules set.
- **Variants are data attributes** on its root (`data-size`, `data-color`, `data-variant`), and its style block is in
  this order: the root, its inner parts, its states (focus, disabled, loading), its sizes, its colours, its variants;
  last, what's drawn over a variant (a field marked invalid). The same names everywhere: `size` is a `BaseSize`
  (`xs` to `xl`), `color` a `BaseColour`, `orientation` a `BaseOrientation`, and a variant drawn bare is `none`.
- **A field** (a control a value is typed, picked or turned in) takes `class` and `style` on its root, and any other
  attribute or listener on the native control inside (`aria-label`, `@keydown`); it has a `color`, and exposes `el`
  (that control) and `focus()`.
- **No specificity**: every selector is in `:where()`, so any class an app gives it wins, and source order decides
  between its own rules.
- **Disabled is marked once**: a part whose rules ask whether it's disabled more than once marks its root
  `data-disabled` (as Reka UI's parts mark theirs), and its hovers are `:not([data-disabled])`.
- **`data-slot` on every inner element**, and a `ui` prop of a class for each, by the same names
  (`ui: { base, label, leadingIcon, trailingIcon }`). Slot names are public: never rename one.
- **Scoped**, but for two reasons, when the sheet is global (`<style src="./styles/<Part>.<what>.css">`, no `scoped`) and
  its first line says which: what it draws is rendered outside its template's reach (portalled inside Reka UI's parts, or
  drawn by another library), or it styles a class it gives another part's inner element through that part's `ui` (a
  scoped sheet reaches only the other part's root).
  A part never reaches into another with `:deep()`: it gives the other a class (through its `ui`, or `class`), or sets
  its custom properties. A class given to a part it draws is styled after that part's own rules (it's imported
  first), so it wins. The one `:deep()` is for what an app slots in: Vue only honours `:slotted()` written inline in
  the `.vue`, not in a sheet given by `src`, so a sheet styles slotted content as `:where(.part-slot) :deep(…)`.
- **A context's look comes from the part**: a toolbar or a dense inspector doesn't restyle the parts inside it with
  descendant selectors; it sets their custom properties, or, when that can't say it, provides a value the part reads
  and turns into a data attribute.
- **Every part, not only the base ones**: a part that isn't `Base*` follows the same rules, named for itself. Its
  root's class and its custom properties are its name in kebab case (`NumberField`: `.number-field`,
  `--number-field-height`; `EditorIconButton`: `.editor-icon-button`, `--editor-icon-button-size`), and its inner
  elements' classes are the root's and the slot's (`.number-field-label`). A token is named for a role
  (`--editor-field`, `--editor-surface`), never for a part, and no part is named for a token's role, so the two never
  meet. Its root's `data-slot` is `root`; one drawn as a base part keeps that part's.
- **Logical properties**: `margin-inline-start`, `inset-inline-end`, `text-align: start`, so a part reads right to
  left too; a shorthand where one says it (`border-block-end: 1px solid …`, `transition: opacity …`). What only CSS
  can't turn says so for right to left: an icon pointing along the line takes `.editor-directional`; a gradient or a
  slide that runs toward the end is flipped under `:dir(rtl)`; arrow keys read as the line runs are
  `keyAlongText(key, isRightToLeft(element))` (`src/utils/direction.ts`), read as they're pressed; and a side an app
  names is `start` or `end`, which `useDrawnSide` turns into the `left` or `right` Reka UI and vaul-vue place it at.
  Only what's drawn in a picture's own space (the canvas, a chart) stays left to right.
- **A value is a `v-model`**, and what a part offers to pick from is its `items`. A change that joins the undo step
  before it (a drag's moves after its first) says so as `update:modelValue`'s second argument, `{ record: false }`
  (`ChangeOptions`), so an app with an undo history listens with `@update:model-value="(value, options) => …"`, and
  one without binds `v-model`. A part declares its model with `defineModel`, unless it passes `ChangeOptions`: then a
  `modelValue` prop and a typed `update:modelValue` emit, since `defineModel`'s own event would hide the second
  argument's type from an app's listener.
- **Words from labels**: a part says nothing in English itself. Its words are `useLabels()` keys (a word several parts
  say is a plain key, `close`, `search`; a part's own begin with its name, `fontPickerSearch`; words with a name in
  them hold it as `{name}`, filled by `fillLabel`: `'Resize {pane}'`), and a prop for the same words wins.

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

`playground/` is pegboard's docs, laid out as an editor made with pegboard. Its front page (`#/`) says what pegboard
is, points at its guides, and shows every part as a card, a small live preview of its demo, by kind; each part (`#/<id>`, `#/number-field`)
is its demo in a titled frame, drawn light or dark and a phone's, a tablet's or the whole width, beside its
docs in tabs: About (what it is, its usage to copy, what to try, how it works); Props, its controls, while the frame
draws the one part they set instead of the sheet (`#/<id>/props`); Code (the demo's own source, the full showcase, under
the markup for the props set, once any are); and Reference (each component's props and v-models, events, slots, CSS variables and what it exposes; a
function's signature and parameters, read from the source, filtered by name). Its guides (`#/start-here`), first in the
sidebar, are pages of words with examples drawn live over their code (below). ⌘K finds a part or a guide, and ¶
beside the theme turns the whole page right to left, remembered as the theme is. It reads pegboard from its
source, so every change shows at once; a new file in `src/` needs it started again. It never ships: `files` publishes
only `dist` and the stylesheet.

| In `playground/` | What it is                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `app/`           | The page's own components, each a folder as a part is: `App/`, `FrontPage/`, `DemoStage/`, `Inspector/`, …       |
| `app/specimens/` | What a demo lays its parts out with: `SpecimenSheet`, `SpecimenGrid`, `SpecimenRow`, `SpecimenItem` (below).     |
| `lib/`           | What the page reads: `catalogue.ts` (every part, by kind), `route.ts` (the address), `api.ts` (the reference), … |
| `demos/<kind>/`  | Each part's demo, in a folder named for its kind (`demos/fields/NumberFieldDemo.vue`), as `src/` is.             |
| `guides/`        | Each guide's markdown (`start-here.md`), and the examples it draws in a folder named for it (`start-here/`).     |
| `public/`        | The pictures the demos show.                                                                                     |

### Writing a guide

A guide takes a newcomer from nothing to something working: Start here, and a recipe for each kind of screen (an
editor, a dashboard, a settings page). It's a `guides/<id>.md`, listed in `lib/guides.ts`, and the examples it draws
are the `.vue` files in `guides/<id>/`. Where its markdown says `<!-- example: Toolbar.vue -->`, the page draws that
file live, over its whole source (styles too) with a copy button; `wide` after the name draws it as wide as the page
(a form with its labels beside its fields), `tall` in a tall frame as wide, its height its page's (an editor, a
dashboard). A recipe builds its screen in steps, each a whole file grown from the one before.

- **Every example is a whole file an app can copy as it is**: it imports only `vue`, pegboard's entries and pegboard's
  peers (`@vueuse/core`, `@munsonlabs/sigil`, `reka-ui`), never the playground, and lives inside the app's `BaseApp`.
  `test/playground/guides.spec.ts` fails on an example that imports anything else, or that no guide draws.
- **Plain, short English**, a sentence a beginner follows, top to bottom; each step says what it adds, then shows it.
- A link to another page is its address (`#/dashboard-recipe`). Each feature's `README.md` (`src/features/<name>/`)
  is a guide too, drawn from the file itself, its links to another feature's README sent to that one's guide.

The accessibility spec mounts every example, as it does every demo.

### Writing a demo

A demo is a `<Part>Demo.vue` in `demos/<kind>/`, listed in `lib/catalogue.ts`, and is the example of how to use its
part: the Code tab shows its script and template (not its styles), so it's written as an app would write it. The frame
centres it on the canvas, and draws it in the theme and width picked above it: it sets no size, background or theme of
its own. One that needs the whole frame (a canvas, the docks) is listed `full`, and fills it.

It's a specimen sheet: every variant, colour, size and state the part has, each named, so nothing on it needs
guessing at. `app/specimens/` lays one out:

- `SpecimenSheet` round them all, a labelled block under another.
- `SpecimenGrid` for two axes at once: the part drawn for each `rows` × `columns` (variants down, colours across),
  each named at its edge (`rowName` and `columnName` when a value isn't the name to show).
- `SpecimenRow` for one: the part for each of `items` (the sizes, `xs` to `xl`) by its `item` slot, each named under
  it; or the `SpecimenItem`s in it, each with its own `label` (the states: Disabled, Loading, Invalid).
- Anything else (a working example: a form, a toolbar) is a block of its own after them, under its own
  `SpecimenRow`'s label.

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

Every control on a sheet has a name a screen reader says (its label, or an `aria-label` when it's an icon alone): the
accessibility spec mounts every demo, and fails on one without.
`test/page/serverRendering.spec.ts` renders every demo and example in Node too, and fails on a part that reaches
for `window` or `document` before it's mounted: a part measures or listens in `onMounted`.

Its card on the front page shows the demo itself, half size and not to be clicked, drawn as it scrolls near. A demo
too big to read that small gives a `<Part>Preview.vue` beside it (`demos/base/BaseButtonsPreview.vue`): a few of its
parts at their most typical, sized for a card (about 30rem by 18rem before it's halved). One listed `full`, or
`ownsKeys` (it listens for keys on the window: the playground then leaves ⌘K and the zoom's keys to it), is shown by
its kind's icon until it has a preview.

What a component is, and each of its props, is said in a `docs` export (a `ComponentDocs`) in the `<Part>.docs.ts`
in its `scripts/`, its props themselves (a `…Props` in its `.types.ts`) without comments:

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

Its `usage` is the few lines an app writes to use it, a whole `.vue` file: its imports, its template with its
`v-model`, and the script it needs, drawing only the icons pegboard bundles (the icons spec reads it too). The About tab shows it first, with a copy button, for each name its page is
about; the demo, on Code, is the full showcase. Every part an app can import has one, and so does the first name of
every entry in the catalogue (a function's goes in its script's `docs`): `test/playground/usage.spec.ts` fails on one
without, and compiles each, checks it imports only what `vue` and pegboard's entries export and draws only what it
imports, and type-checks them all with `vue-tsc`, as an app's own files.

A function keeps its JSDoc description, its types in its signature; a script's `docs` (a `ScriptDocs`) is keyed by the
function it's about (`export const docs: ScriptDocs = { useShortcuts: { howItWorks, tryIt, usage } }`). No part imports its
`.docs.ts` and no entry exports `docs`, so no build has them: the playground finds a part's by its file name
(`playground/lib/api.ts`).

The reference reads a component's `defineProps<…Props>()` (each member, `?` for optional, the type found in its
`.types.ts` or `src/types/`), its `withDefaults` (a
boolean with none is `false`, as Vue gives it), `defineModel<…>()` and `defineEmits<{ … }>()`; a prop that's a union of
strings (`'buttons' | 'cycle' | 'menu'`) gets a menu in the Props panel. So a props type stays flat, a member a line.

A part listed with `controls` in `playground/lib/catalogue.ts` (`{ of, values, choices?, model? }`) has a **Props** panel
too: the component live, a control for each prop simple enough to set by hand, and **Copy as code**
(`playground/lib/controls.ts`).

```bash
npm run dev                # the playground, on http://localhost:5420
npm run dev:pack           # the built entries, rebuilt on every change, for an app that uses dist/
npm test                   # the specs, and test/browser/'s in Chromium and WebKit (npx vp exec playwright install chromium webkit, once)
npm run test:shots         # every demo's screenshot against its baseline: before committing a change to how something looks
npm run test:shots:update  # the screenshot baselines, written again from what the demos draw now
npm run icons              # pegboard's Lucide icons, and the playground's, as SVG: after naming one it hasn't drawn before
npm run size               # after npm run build: each entry's gzipped size against its budget
```

`test/` has a folder for each kind the tables above have and `features/<name>/` for each feature, as `src/` has
(`page` and `helpers` for the Page table's, `playground` for the playground's). What needs a real browser (a part
right-clicked, dragged, followed) is a spec in `test/browser/<kind>/`, the same folders, mounted with `mountInApp`
(`test/browser/mount.ts`), inside `BaseApp`, and drawn with pegboard's stylesheet alone. `test/browser/accessibility.spec.ts` mounts every demo and every guide's example, and what they open, and fails on anything
[axe-core](https://github.com/dequelabs/axe-core) finds serious or critical. `test/browser/base/direction.spec.ts` checks the parts right to left.

`test/browser/screenshots.spec.ts` draws every demo light and dark, 1280 wide and as tall as it is (one listed `full`
fills a 1280 × 900 page), in Chromium and WebKit, and compares each with its baseline in `test/screenshots/`
(`<Demo>-<scheme>-<browser>-<system>.png`), with animations and carets off, a fixed date, and the playground's icons. It
runs in a project of its own (`screenshots`), headless and never scaled down, so it draws the same wherever it runs,
and only when asked for: `npm test` (and `npx vp test`) runs `unit` and `browser`, and `npm run test:shots` the
screenshots, so a copy without the baselines, or CI on another system, never fails on one missing. Run
`npm run test:shots` before committing a change to how something looks. A picture that
differs by more than 0.1% of its pixels fails, and what it drew and the difference go to `test-results/` (which git
ignores). A change meant to change how a part looks takes `npm run test:shots:update` and its new baselines in the same
commit: look at each before committing. A demo with no baseline (a new one, or a system with none, as a Linux CI's)
fails once, with its baseline written.

`npm run size` (`buildtools/check-size.ts`) reads `dist/` and prints each entry's gzipped size, its own file and every
chunk it imports, and `parts.css`'s, against `buildtools/size-budget.json` (in kB, about 10% over what they were when
set), and fails on one over its budget. One that grows for a reason worth it gets a new budget in the same commit.
