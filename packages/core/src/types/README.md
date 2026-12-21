# core/src/types

The shapes every part of core shares, in `index.ts`. `vite-env.d.ts` lets TypeScript read `.vue` imports, a block's
`spec` included.

## A widget

A **definition** is a widget as JSON: its `version` (the shape it's written in, 2), an `id`, its `match` (the tests its
data must pass for it to be picked) and a `root` **node**. Each node has:

- a `type`, its `props`, and its `bind` (a prop to the value path it reads);
- for a container, its `children`;
- its `on`, with `click`, the action a tap runs: a path (`"actions.open"`) or `{ action, arg }`;
- its `slot`, the place in its parent it goes;
- its `style`, `hover`, `pressed` and `focus`, each **style values** by CSS property;
- its `bindStyle`, a CSS property to the value path it's taken from;
- its `styleWhen`, each a **style rule**: an `if`, and the `style` while it holds;
- its `if`, the **test** that says when it's drawn: a path, a **condition** (`{ path, op, value? }`), or `{ any }` or
  `{ all }` of tests.

A definition's **variants** are its other looks. Each has an `id`, a **rule** (`when`: an `if`, a list of `size`s, a
`minWidth`, a `maxWidth`) and its **overrides** by node id: `hidden`, `order` of its children's ids, and `props` and
`bind` over the node's own, `null` taking one away. A **size** is `narrow`, `medium` or `wide`, each a range of widths.

A definition's `vars` are its own **token values**, by name, over its kit's theme, and a variant's go over those. Its
`state` is its **state values**, each as it starts.

A definition of `kind` `component` has `props` where a widget has a `match`. Each is a **component prop**: its type (a
**component prop type**: `string`, `number`, `boolean`, `enum` with its `options`, `object`, `list` or `action`), its
`default` and its `description`.

## Blocks

A **block** is what draws a node of its type: its spec and its `component`. Its spec holds:

- the `label`, `icon` and `group` an editor shows it by;
- whether it holds children, and whether it `repeats` them once per item;
- its named `slots`, each a **slot rule**: what it `accepts`, and its `max`;
- its props, with their defaults and what a binding to each `accepts`. A prop's spec says the name it was
  `renamedFrom`, when it had another;
- its own **block events**, by name, and its own `tokens`;
- whether it's `retired`: `true`, or the type replacing it.

A **retired use** is a node using a retired block: its widget's `id` and `name`, the node's `nodeId` and `type`, and the
`block` and its `replacement` as an editor names them.

An embed's options are its kit's:

- **iframe block options**: the `heightEvent` its page posts;
- **html block options**: whether it `allowScripts`, and how it `loadScript`s one;
- **tweet block options**: the `embed`, an **embed tweet**, drawing a post by its `id` in a `theme` and answering how to
  stop.

A **search query** is what the Search block emits: its `query` and `sort`. A **region's options** are a region block's
`type` and its slot rule.

The **element options** define a custom element: its `kit` and `context`, `indexFor` (where a library's channel index
is), the `stylesheet` it draws with, and its `tag`.

A **placeholder** is what an editor's stand-in for a node that drew nothing is handed: the `node`, its `block`, the path
it read that was `empty`, and the `error` it failed with.

## A kit

A **kit** is an app's sources and blocks, its themes and tokens, and two hooks.

- Its **themes**: each has an `id`, a `label`, its `values` by token name, and the `dark` partner it names or the
  **scheme** it's in, `light` or `dark`. A widget's **scheme preference** is one of those, or `auto`, the device's.
- Its own **tokens**: each a `name`, a `default` and a `description`.
- `guard` is asked before every action, with what's about to run.
- `track` is told of each action (`blocked` or not), of each widget coming into view, and of each **failure**: an
  `error`, whether it stopped something `drawing`, and the `widget` and `node` it was in.

A **source** is what bindings read under its `id` (`story.title`). Its `fields` are typed: a list's `item`, an object's
`fields`, and `open` when any path under it reads. Its values come from `setup({ data, index, context })`, or from
`use`, a composable.

- **Locals** are the values a node reads before the kit's sources: a Repeat's `item`, and its `repeat`, a **repeat
  position**.
- A **value reader** reads a value by its path.
- A **value in scope** is what a node can read: its `path`, `type`, the `group` it's listed under, and whether it's
  `open`.

A **problem** is what's wrong with something a person wrote, as a sentence in its `message`. It has the `nodeId`,
`variant` and `fetch` (one of the widget's fetches, by name) it's at when it has them. It's an error unless its
`severity` is `warning`.

A definition's `fetch` names each **fetch spec**: a `url` or `bind: { url }`, how often it fetches again (`every`, in
seconds), and the `reader` it's read through. What it **fetched** is its `data`, `loading` and `failed`.

- A kit's **readers** each have `headers` and `read`, given what was **asked** (`url`, `context`, `data`).
- Its **kit fetch** is what widgets fetch with.
- **Fetch answer options** name the `reader`, `context` and `data` an answer is fetched with.

A kit's **icon set** is a `base`, its `custom` SVGs and a `map` of names. A **kit icon set** is one of its own: a
`url(name)`, a `map` and a `transform`.

A **kit manifest** is a kit as JSON: its blocks' specs, its sources' fields, its tokens, its readers, the widget format it
reads and the features it knows. A **built app** is a build's `name` and its manifest. A **build issue** is a problem of
one, with its `build` and `part`.

## A library

A **library** is a kit's widgets in one file: its `format`, `version`, `kit`, `publishedAt` and `vars`. **Library
options** say when it was published, and its look. A **loaded library** is the widgets kept, those **skipped** (each an
`id`, its `name` and its `issues`), and its `vars`.

A **publication** is the files to publish, by name, and its **index**. Each widget has an **index entry**: its `id`,
`name`, `match` and `file`, and the `definition` itself when the index carries it. An index is stamped `checked` with the
kit its widgets passed against, and names the file its `layouts` are in. An **index cache** is where a loader keeps the
last one (`getItem` and `setItem`, as `localStorage` has).

- A kit's `library` is a **widget loader**: `load(id)` and `loadFor(data, options)`. Its **pick options** are the
  widgets it passes over (`except`).
- A **library loader** is what `createLibraryLoader` answers: its widgets and, when asked, its layouts.
- It reads files with a **fetch file** (the browser's `fetch`, or one an app or a test gives), which answers a **fetched
  file**.

## Extensions

- **Extension files** are a build's files by path, as bytes.
- An **extension manifest** names its module (`entry`) and its `styles`.
- An **extension bundle** is its files, manifest and `size`. **Bundle found** is a bundle, or the `problem` with one.
- An **extended kit** is the kit with extensions' blocks, those `added`, and each **extension failure** (its `url` and
  `problem`).
- **Extensions options** say how one is `load`ed, and the `base` a kept copy's path is from.

## Formats

A **step** is how a format's older version is read now: `{ from, to, changes }`. Each **step change** is code, an
`upgrade`, and the sentence that `describe`s it. What's **upgraded** is the value brought up, the `changes` made, and a
`problem` when it can't be.

- A **mapped definition** is a definition with each of its parts changed, and the `changes` made.
- **Read definition** is `readDefinition`'s answer, the same for a definition. Its **read options** are the version it's
  brought up `to`.
- **Formats** are the versions this Curlytail reads and writes, and the features it knows.

A **feature** is a field an older reader would misdraw: its `id`, its **feature kind** (`definition` or `layout`), a
sentence that `describe`s it, and `usedBy`, whether a value uses it. A definition and a layout say the ones they use in
`requires`; each is **featured**, the value of its kind.

## Layouts

A **layout definition** is a page of items as JSON: its `version`, `id`, `name`, `match` and `columns`, its `widths` (a
widget whose items take a row of their own, `full`), and its `sections` top to bottom.

- A **layout section** has an `id`, whether it `repeat`s, its `style` and its `slots`.
- A **layout slot** has its `span` and `rows` **by breakpoint**. A **breakpoint** is `sm`, `md` or `lg`, each a
  **screen**'s.
- A slot takes its **slot fill**: how many it `take`s, `where` they hold, and `widgets`. Each is a **fill widget**: a
  `widget`, its `variant`, and `only` the items that variant suits. Or a slot takes the one it `pin`s.
- A slot also has the `widget` and `variant` it draws with, and whether it's `hidden`.

What's drawn:

- A **placement** is a slot's items as drawn, in its `section` and `pass`: a `part` of it, or a `full` row.
- A **band** is a section's run of cells as drawn, in its `pass`, with its `style`.
- A **placing widget** is what an item is placed by before its widget is loaded: its `id` and `match`.
- The **place options** say which `definitions` draw the items, read through an **item reader**, and whether to
  `showEmpty` slots.

A layout's **layout variants** each have an `id`, a `label`, a rule (`when.if`), the **slot overrides** and **section
overrides** (a band's `style`) it makes by id, and its `order` of slots. A **resolved layout** is the layout with one
over it, and that variant's id.

A **layout problem** is a sentence at the `section`, `slot` or `variant` it's about. The **layout check options** name
the library's widgets, so a widget it draws with that isn't there is said.

## Bringing things in

What's **admitted** is a widget brought in, the `changes` made and its `problems`; an **admitted layout** is a layout's.
The **admit options** are the `library` it may use, and whether to `check` it.

**Update options** say whether to `dropUnknown` props. The **updated drafts** are the drafts and each **kit change**:
the `widget` and the `change`.
