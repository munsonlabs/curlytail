<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/studio.svg" width="176" height="176" alt="Curlytail Studio">

# @curlytail/studio

</div>

The studio for Curlytail widgets in one package: the studio as an app, the editor alone, its API, and each module, an
entry each. `apps/studio` and `apps/api` are the studio deployed with it.

```sh
npm install @curlytail/studio @curlytail/core @curlytail/sdk @curlytail/pegboard vue
```

Its entries, the one list of modules its page and its API share, and every name it exports: in the docs,
[Studio](https://curlytail-docs.pages.dev/studio-package/getting-started/introduction). What a person does in it:
[The studio](https://curlytail-docs.pages.dev/studio-package/the-studio/overview).

## Changing it

- **What's published** is `src/`, the studio's app frame and a host like the server, and `bundle/`, the other entries.
  `bundle/` only re-exports the editor, the server and each module, a module's halves in `modules/<name>/`. It's the
  one folder that may import any package (`buildtools/checks/modules.ts`).
- `vp pack` builds both into one `dist/`, the entries and their sources named in `package.json`'s exports. It carries
  every package of the repo's but its peers (`vue`, core, the sdk, pegboard), each from its source, its types too, and
  leaves what's on npm to the app. Each chunk imports its own styles. Only `dist/` ships.
- A module's entry is its studio part by default, and its server part under the `node` and `worker` conditions. In the
  repo, `packages/vite.source.ts` reads it the same way, `serverPackagesFromSource` for an API.
- `npm run checks` holds its entries, what it ships and its peers (`buildtools/checks/studioPackage.ts`). After a build,
  `buildtools/checks/outsideApp.ts` installs it packed into an app outside the repo and runs its page and its API.
- The router names no module's page. Each change of page is a view transition (pegboard's `transitionPages`): the
  header's pills, its tabs' highlight and each library's card glide into place while the rest crossfades.
- `embedded` keeps it to the element it's mounted in, `BaseApp`'s `contained`: no title, no `<body>` style, its scroll
  its own, its scheme the app's. `library` and `pages` narrow it (`src/types/`).
  [Embedding](https://curlytail-docs.pages.dev/studio-package/features/embedding).
- Every page is drawn in pegboard's `BaseApp`. A page that `fills` the window (an editor) has it to itself; any other
  sits under the header, whose parts fold a step at a time on one row.
- **While it loads**, a loader is held back a moment so a quick load never shows it. A library's overview shows its own
  shape under the header instead, and a page that `fills` shows an editor's.
- **The phone** shows the open library's page as a reader gets it (`phoneFor(library)`), or the studio's feed. Each
  choice made of it is remembered in this browser.
- **New library** makes its id from the name, refusing in a sentence when it's taken. A new widget from the overview is
  saved with the drafts before the editor opens on it.
- Coming back, the overview is drawn as it was left and scrolled where it was, then brought up to date.
- **Apply template** copies keep the template widget they came from. The overview marks a copy, a layout or the look
  the app's build has changed, and its pill counts them all: [Template updates](https://curlytail-docs.pages.dev/studio-package/the-studio/template-updates).
- **The editor page** opens `<CurlytailStudio>` on the library's drafts, look and icon set (`useDrafts`,
  `useLibraryTheme`, `useLibraryIcons`), keeping the widgets a webview's page draws (`kept`). It's given the kit in the
  library's look, its samples, each module's `plugin`, and the library's fonts and images as the `fonts` and `images`
  services.
- The host never grows a key per module: what's a module's is a service. Each module's `provides(host)` is made first,
  then each `setup(host)`, so what one asks of another doesn't depend on the order they're listed in.
- The docs' [Exports](https://curlytail-docs.pages.dev/studio-package/api/exports) page is held to its entry:
  `npm run check:api`, in the `docs` branch's `apps/docs`, fails until a name added is listed there.
