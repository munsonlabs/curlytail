# studio/src/frame

What every page is drawn in.

| File                 | What it is                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------- |
| `StudioFrame.vue`    | The app's root, in pegboard's `BaseApp`: the loader, the header and the open page        |
| `useLibraryReady.ts` | Whether the open page can be drawn, and whether its library has no app at all            |
| `useStylesheets.ts`  | Stylesheets linked into the page while they're listed                                    |
| `embedding.ts`       | How the app holds the studio: embedded or not, its scheme, its one library, its pages    |
| `AppHeader.vue`      | The header: three pills folding a step at a time on one row (pegboard's `useFitLevel`)   |
| `AppLoader.vue`      | On the way in: the studio's mark and what's being waited for, in pegboard's `BaseEmpty`  |
| `studioIcons.ts`     | The Lucide icons the frame and the phone's panel draw beyond pegboard's and the editor's |

## Changing it

- **The loader** shows until the first page's code is in, so the header's never drawn without that page's actions. It
  fades in only after a moment, so a quick load never shows it.
- **The page's shape** shows until the open library can be drawn (`useLibraryReady.ts`): the libraries read, then the
  app, its kit and the library's own blocks added, once for each library.
- **The header** shows only its first pill while the library's app is read. The others come in together, folded before
  they're painted. Each pill, the tabs' highlight and each tab is named, to glide as the page changes.
- **Embedded** (`embedding.ts`), `BaseApp` is `contained`: the root fills its element and the pages scroll in its
  `.studio-view`. It leaves the tab's title to the app, styles only its root, and takes the app's scheme
  ([Embedding](https://curlytail-docs.pages.dev/studio-package/features/embedding)).
- The branding's accent is `BaseApp`'s `accent`, shaded by pegboard to read in light and dark.
