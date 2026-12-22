# core/src

Each file at the top is an entry:

- `index.ts`, for an app;
- `editing.ts`, for an editor;
- `definitions.ts`, for a server or a script, with nothing of Vue's;
- `layout.ts`, for an app placing items in layouts;
- `shared.ts`, for a host sharing Vue and Curlytail with a build made without them. Its list and key are in
  `sharedModules.ts`, which imports nothing, for that build's own tools to read. The optional entries (icon, video)
  offer themselves through `sharedOptional.ts` once a page loads them, a module of its own so neither pulls in
  `shared.ts`.

Each folder is one part of drawing a widget, with its own README.

| Folder         | What it holds                                                                                |
| -------------- | -------------------------------------------------------------------------------------------- |
| `types/`       | A definition, its nodes, a block, a kit, its sources and hooks: the shapes every part shares |
| `render/`      | `<Widget>` and `<WidgetNode>`: a definition drawn as its tree, node by node                  |
| `kit/`         | What an app plugs in: a kit of sources, blocks, a guard and a track, and `provideKit`        |
| `definitions/` | A definition as data: its tree, paths, tests, variants and ids, and what's wrong with it     |
| `formats/`     | A widget's versions: the steps that bring an older one up, and the versions read and written |
| `components/`  | Components: JSON pieces widgets reuse as blocks, and the kit that draws them                 |
| `blocks/`      | The blocks widgets are built from                                                            |
| `theme/`       | How widgets look: the tokens blocks read, their defaults, and themes                         |
| `layouts/`     | Layouts: a page of items on a grid of sections and slots, and which items go where           |
| `extensions/`  | Kit extensions: blocks a library brings, built apart from the app                            |
| `starter/`     | JSON components any kit can start from, the `./starter` entry                                |
| `element/`     | `<curlytail-widget>` and `<curlytail-layout>`, custom elements for any page                  |
| `library/`     | Publishing and loading a library of widgets                                                  |
