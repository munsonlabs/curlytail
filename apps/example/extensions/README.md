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

Each is a module whose default export is `{ blocks }`, each block its spec and the custom element that draws it.
Writing one, its props and its handle are in the docs:
[Kit extensions](https://curlytail-docs.pages.dev/guide/guides/kit-extensions).

## Changing it

- There are two charts because a web component can be made with anything. The plain one shows there's nothing to
  Curlytail's side of it, and the Vue one that a team writing Vue doesn't carry a second Vue to every reader.
- The other two work with the app in the two ways an extension can: through the widget's handle (`saved-stories`),
  past the kit's guard and heard by its track, or through the page's own bridge (`saved-count`), with what that costs.
- `npm run zip` in each makes the zip to add, in its `dist/`. `npm test` in each checks it, and that its zip joins the
  example's kit.
- To try the reader's two, drop both zips on the **Example** library's **Extensions** page and put them in a widget the
  feed draws. Save a story in the studio's phone and both follow; publish, make it live, and the feed draws them too.
