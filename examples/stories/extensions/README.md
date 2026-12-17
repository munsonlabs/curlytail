# examples/stories/extensions

Blocks a library adds to its app's kit on its own, with no new build of the app: each is zipped and added on a
library's **Extensions** page (or linked from a dev server while it's made), kept with the library and published
beside it, so the feed draws it once a release that has it is live. None is added to any library by itself.

| Folder           | What it is                                                                                                            |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| `chart-element/` | `Sparkline`, a web component in one plain JavaScript file: no build, nothing of Vue or Curlytail                      |
| `chart-vue/`     | `Chart`, bars or a line, written in Vue and built as a web component, its styles in its shadow and Vue the page's own |

Both are the same kind of thing to Curlytail: a module whose default export is `{ blocks }`, each block its spec
(`type`, `props`, where Insert lists it) and the custom element that draws it (`element`), defined as the module loads.
Curlytail sets a block's props on its element as properties, a list as a list; the page's CSS variables reach into its
shadow, so it follows the library's look, light or dark. Why both: a web component can be made with anything, and the
plain one shows there's nothing to Curlytail's side of it; the Vue one shows a team writing Vue doesn't carry a second
Vue to every reader, nor two Vues on one page, which would draw nothing of each other's.

`npm run zip` in each makes the zip to add, in its `dist/`.
