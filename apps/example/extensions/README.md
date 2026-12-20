# apps/example/extensions

Blocks a library adds to its app's kit on its own, with no new build of the app: each is zipped and added on a
library's **Extensions** page (or linked from a dev server while it's made), kept with the library and published
beside it, so the feed draws it once a release that has it is live. None is added to any library by itself.

| Folder           | What it is                                                                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chart-element/` | `Sparkline`, a web component in one plain JavaScript file: no build, nothing of Vue or Curlytail                                                         |
| `chart-vue/`     | `Chart`, bars or a line, written in Vue and built as a web component, its styles in its shadow and Vue the page's own                                    |
| `saved-stories/` | `ExampleSavedStories`, the reader's saved stories through Curlytail's handle: the kit's `app.savedStories`, and Unsave run as the kit's `actions.unsave` |
| `saved-count/`   | `ExampleSavedCount`, how many the reader saved, read from the page's bridge itself (`window.exampleBridge`), and what reaching past the kit costs        |

Each is the same kind of thing to Curlytail: a module whose default export is `{ blocks }`, each block its spec
(`type`, `props`, where Insert lists it) and the custom element that draws it (`element`), defined as the module loads.
Curlytail sets a block's props on its element as properties, a list as a list; the page's CSS variables reach into its
shadow, so it follows the library's look, light or dark.

The two charts draw from their props alone. Why both: a web component can be made with anything, and the plain one
shows there's nothing to Curlytail's side of it; the Vue one shows a team writing Vue doesn't carry a second Vue to
every reader, nor two Vues on one page, which would draw nothing of each other's.

The other two work with the app they're drawn in, the two ways an extension can. A block that asks for it
(`handle: true`) is given the widget's handle as its element's `curlytail` property: `get(path)` and
`subscribe(path, listener)` read the kit's fields by the paths a widget binds, and `do(action, value)` runs one of its
actions, past the kit's guard and heard by its track, as a tap would (`saved-stories`). Or it reads the page's own
bridge, with what that costs (`saved-count`).

`npm run zip` in each makes the zip to add, in its `dist/`; `npm test` in each checks it, and that its zip joins the
example's kit.
