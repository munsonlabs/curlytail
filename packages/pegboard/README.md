<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/pegboard.svg" width="176" height="176" alt="Curlytail Pegboard">

# @curlytail/pegboard

</div>

What an editor in Vue is made of, drawn with Reka UI's behaviour under pegboard's own stylesheet, importing nothing of
Curlytail.

Installing it, its look and its parts by group: in the docs,
[Pegboard](https://curlytail-docs.pages.dev/pegboard/getting-started/introduction). Every part's demo, props, slots and
types: its playground, [curlytail-pegboard.pages.dev](https://curlytail-pegboard.pages.dev).

| Entry                           | What it is                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `@curlytail/pegboard`           | The parts, by kind, with the composables and plain functions they're made of |
| `@curlytail/pegboard/drag`      | Drag and drop over Pragmatic drag and drop (`src/features/drag/`)            |
| `@curlytail/pegboard/docks`     | Dockable panels, dragged between sides, floated and remembered               |
| `@curlytail/pegboard/tree`      | A tree of layers, and the breadcrumbs to what's selected                     |
| `@curlytail/pegboard/devices`   | A page on a phone or a tablet, and a grip that resizes it                    |
| `@curlytail/pegboard/tour`      | A guided tour over the real interface                                        |
| `@curlytail/pegboard/json`      | A JSON editor in CodeMirror, and the document behind it with one undo        |
| `@curlytail/pegboard/style.css` | The look: its tokens, and the page reset `BaseApp` draws in                  |

## Where things are

| Folder                   | What's in it                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| `src/components/<kind>/` | Only components, a folder for each kind, as the playground's sidebar groups them                  |
| `src/composables/`       | Every `use…`, a file each, named for its main one, with the functions it's made of                |
| `src/utils/`             | Plain functions, each used on its own or by several parts (`formatWhen.ts`, `snap.ts`)            |
| `src/features/<name>/`   | The other entries, a folder each: its `index.ts`, its parts in `components/`, the rest `scripts/` |
| `src/types/`             | What several parts share, a file for each kind of part and each feature                           |
| `src/styles/`            | The global stylesheet, `style.css`'s files, a file each in the order they cascade                 |
| `playground/`            | Pegboard's reference: each part's demo and docs, and the guides (`guides/<id>.md`)                |

A part's name says what it is: `Base*` is a primitive every other part is drawn with, `Editor*` the editor's own shell,
and every other part is named for what it is (`NumberField`, `LayerTree`).

## Writing a part

`BaseButton`, `BaseInput` and the menu (`BaseDropdownMenu/`) are written this way: copy them.

- **A part is a folder named for it.** Only `.vue` files are at its top. Its sheets are in `styles/`, and its
  `.docs.ts`, `.types.ts` and helpers in `scripts/`. A piece several parts draw is a part of its own.
- **Its types** are in its `.types.ts`, exported by its entry (`export type * from …`). Shared ones are in `src/types/`.
- **Tokens first.** A colour, corner, shadow, size, speed, easing or layer an app might theme is an `--editor-*` token
  ([Tokens](https://curlytail-docs.pages.dev/pegboard/the-look#tokens)), never a literal. A value in two parts becomes one.
- **Its custom properties are named for it** (`--base-button-height`), never bare. A public one is never declared by
  the part, read with its own value as the fallback, and listed in its `docs` under `cssVariables`.
- **Variants are data attributes** (`data-size`, `data-color`, `data-variant`), and `size`, `color` and `orientation`
  mean the same in every part. Its rules go root, inner parts, states, sizes, colours, variants.
- **No specificity.** Every selector is in `:where()`, so an app's class wins. Disabled is marked once, as
  `data-disabled`.
- **`data-slot` on every inner element**, with a `ui` prop of a class for each by the same names. Slot names are
  public: never rename one.
- **Scoped**, unless what it draws is portalled outside its template or it styles another part through that part's
  `ui`. Then the sheet is global, named `<Part>.<what>.css`, and its first line says why.
- **Never `:deep()` into another part**: give it a class or set its custom properties. The one `:deep()` is for slotted
  content, since Vue honours `:slotted()` only inline.
- **A context's look comes from the part**: a toolbar sets its parts' custom properties, never descendant selectors.
- **A field** takes `class` and `style` on its root and every other attribute on its native control, and exposes `el`
  and `focus()`.
- **Logical properties**, so it reads right to left. An icon along the line takes `.editor-directional`, and arrow keys
  are read with `keyAlongText`. Only a picture's own space (the canvas, a chart) stays left to right.
- **A value is a `v-model`.** A change that joins the undo step before it passes `{ record: false }` as
  `update:modelValue`'s second argument; such a part declares its emit itself, not with `defineModel`.
- **Words from labels.** A part says nothing in English itself: its words are `useLabels()` keys, its own prefixed with
  its name, a name held as `{name}`.
- **Every part follows these**, not only `Base*`, named for itself in kebab case (`.number-field`,
  `--number-field-height`). A token is named for a role, never a part.
- In `src/`, everything is imported by a relative path, since an app reading pegboard's source would read an alias as
  its own. Only `test/` imports by `@/`.

## The playground

It reads pegboard from its source and never ships (`files` publishes only `dist` and the stylesheet).

- **A demo** is a `<Part>Demo.vue` in `playground/demos/<kind>/`, listed in `playground/lib/catalogue.ts`. It's a
  specimen sheet (`app/specimens/`): every variant, colour, size and state, each named, with no size or theme of its own.
- **Its card** on the front page is the demo at half size, or a `<Part>Preview.vue` beside it when that's too small.
- **Listed `full`**, a demo fills the frame; `ownsKeys` leaves ⌘K and the zoom's keys to it; `controls` gives it a Props
  panel (`playground/lib/controls.ts`).
- **Its docs** are a `docs` export in its `scripts/<Part>.docs.ts` (`ComponentDocs`, or `ScriptDocs` keyed by function).
  No entry exports them, so no build has them. Its props types carry no comments.
- **Its `usage`** is the whole `.vue` an app writes to use it. Every importable part has one; `usage.spec.ts` compiles
  and type-checks each.
- **The reference** reads `defineProps`, `withDefaults`, `defineModel` and `defineEmits`, so a props type stays flat.
- **A guide** is a `playground/guides/<id>.md`, listed in `lib/guides.ts`. `<!-- example: File.vue -->` draws
  `guides/<id>/File.vue` live; every example is a whole file importing only Vue, pegboard and its peers.
- A new part needs its demo and `usage`, and a new group its row in the docs'
  [Parts](https://curlytail-docs.pages.dev/pegboard/parts).

## Running and testing

`test/` mirrors `src/`. What needs a real browser is a spec in `test/browser/<kind>/`, mounted with `mountInApp`.

| Command                     | What it runs                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run dev`               | The playground, on http://localhost:5420, a new file in `src/` needing it started again         |
| `npm run dev:pack`          | The built entries, rebuilt on every change, for an app that uses `dist/`                        |
| `npm run check`             | `vp check` on the scripts, and `vue-tsc` on the components                                      |
| `npm test`                  | The specs, and `test/browser/`'s in Chromium and WebKit                                         |
| `npm run test:shots`        | Every demo's screenshot against its baseline, before committing a change to how something looks |
| `npm run test:shots:update` | The baselines written again: commit them with the change, after looking at each                 |
| `npm run icons`             | Pegboard's Lucide icons, the docs and prose parts' and the playground's, as SVG                 |

- `accessibility.spec.ts` mounts every demo and example, and fails on what axe-core finds serious or critical. Every
  control needs a name a screen reader says.
- `serverRendering.spec.ts` renders every demo in Node, so a part measures or listens only in `onMounted`.
- Screenshots run only when asked for, headless in a project of their own, as their baselines are drawn on one machine.
- After a build, each entry's gzipped size is held to `size-budget.json` (`buildtools/checks/size.ts`, from the root).
  A size that grows for a reason worth it gets a new budget in the same commit.
