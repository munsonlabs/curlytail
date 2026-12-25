<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/studio.svg" width="176" height="176" alt="Curlytail Studio">

# @curlytail/studio

</div>

The studio for Curlytail widgets in one package: the studio as an app, the editor alone, its API, each module, and what
an app it edits imports, an entry each. `apps/studio` and `apps/api` are the studio deployed with it.

Its entries, the one list of modules its page and its API share, and every name it exports: in the docs,
[Studio](https://curlytail-docs.pages.dev/studio-package/getting-started/introduction). What a person does in it:
[The studio](https://curlytail-docs.pages.dev/studio-package/the-studio/overview).

## Changing it

- **What's published** is `src/`, the studio's app frame and a host like the server, and `bundle/`, the other entries.
  `bundle/` only re-exports the editor, the server and each module, a module's halves in `modules/<name>/`. It's the
  one folder that may import any package (`buildtools/checks/modules.ts`).
- An app's entries are the builds and releases modules' app side, each for where it runs: `app` its studio entry,
  `channels` its pages, `vite` its config (`vite` an optional peer), `element` what that builds, and `deploy` on Node.
- `vp pack` builds both into one `dist/`, the entries and their sources named in `package.json`'s exports. It carries
  every package of the repo's but its peers (`vue`, core, the sdk, pegboard), each from its source, its types too, and
  leaves what's on npm to the app. Each chunk imports its own styles. Only `dist/` ships.
- A module's entry is its studio part by default, and its server part under the `node` and `worker` conditions. In the
  repo, Vite reads it the same way by its `workspace-source` condition: the studio half in a page, the server half in
  the API.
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
- **Apply template** copies keep the template widget they came from. The overview marks a copy, a layout or the look
  the app's build has changed, and its pill counts them all: [Template updates](https://curlytail-docs.pages.dev/studio-package/the-studio/template-updates).
- **The editor page** opens `<CurlytailEditor>` on the library's drafts, look and icon set (`src/sync/`), keeping the widgets a webview's page draws (`kept`). It's given the kit in the
  library's look, its samples, each module's `plugin`, and the library's fonts and images as the `fonts` and `images`
  services.
- **Any module left out** is tested, each in turn: `test/withoutEachModule.spec.ts` calls every route of the rest's API,
  none answering 500, and its browser twin draws every page of the rest. A new page goes in its `PAGES`, held to every module's.
- The docs' [Exports](https://curlytail-docs.pages.dev/studio-package/api/exports) page is held to its entry:
  `npm run check:api`, in `apps/docs`, fails until a name added is listed there.
