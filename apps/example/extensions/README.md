# apps/example/extensions

Blocks a library adds to its app's kit on its own, with no new build of the app. Each is zipped and added on a
library's **Extensions** page, or linked from a dev server while it's made. It's kept with the library and published
beside it, so the feed draws it once a release that has it is live. None is added to any library by itself.

| Folder           | What it is                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `chart-element/` | `Sparkline`, a web component in one plain JavaScript file                                  |
| `chart-vue/`     | `Chart`, bars or a line, written in Vue and built as a web component                       |
| `saved-stories/` | `ExampleSavedStories`, the reader's saved stories, through Curlytail's handle              |
| `saved-count/`   | `ExampleSavedCount`, how many stories the reader saved, read from the page's bridge itself |

- `chart-element` has no build, and nothing of Vue or Curlytail.
- `chart-vue` keeps its styles in its shadow, and uses the page's own Vue.
- `saved-stories` reads the kit's `app.savedStories`, and runs Unsave as the kit's `actions.unsave`.
- `saved-count` reads `window.exampleBridge`, and says what reaching past the kit costs.

Each is the same kind of thing to Curlytail: a module whose default export is `{ blocks }`. Each block is its spec
(`type`, `props`, where Insert lists it) and the custom element that draws it (`element`), defined as the module loads.
Curlytail sets a block's props on its element as properties, a list as a list. The page's CSS variables reach into its
shadow, so it follows the library's look, light or dark.

The two charts draw from their props alone. There are two because a web component can be made with anything. The plain
one shows there's nothing to Curlytail's side of it. The Vue one shows that a team writing Vue doesn't carry a second
Vue to every reader, nor put two Vues on one page, which would draw nothing of each other's.

The other two work with the app they're drawn in, in the two ways an extension can:

- **Through the handle** (`saved-stories`). A block that asks for it (`handle: true`) is given the widget's handle as its
  element's `curlytail` property. `get(path)` and `subscribe(path, listener)` read the kit's fields by the paths a
  widget binds. `do(action, value)` runs one of the kit's actions as a tap would, past its guard and heard by its track.
- **Through the page's own bridge** (`saved-count`), with what that costs.

`npm run zip` in each makes the zip to add, in its `dist/`. `npm test` in each checks it, and checks that its zip joins
the example's kit.
