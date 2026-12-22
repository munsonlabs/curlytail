# studio/src/frame

What every page is drawn in.

| File                 | What it is                                                                              |
| -------------------- | --------------------------------------------------------------------------------------- |
| `StudioFrame.vue`    | The app's root, in pegboard's `BaseApp`: the loader, the header and the open page       |
| `useLibraryReady.ts` | Whether the open page can be drawn, and whether its library has no app at all           |
| `useStylesheets.ts`  | Stylesheets linked into the page while they're listed                                   |
| `embedding.ts`       | Whether the studio's `embedded`, and the element its pages scroll in then               |
| `AppHeader.vue`      | The header: three pills folding a step at a time on one row (pegboard's `useFitLevel`)  |
| `AppLoader.vue`      | On the way in: the studio's mark and what's being waited for, in pegboard's `BaseEmpty` |
| `studioIcons.ts`     | The Lucide icons the frame and the feed's panel draw beyond pegboard's and the editor's |

**`StudioFrame.vue`** draws, in turn:

- the loader until the first page's code is in, so the header's never drawn without that page's actions;
- the page's shape until the open library can be drawn, with its bars at once when it was come to from another page;
- the modules' `app-missing` parts for a library with no app;
- a page that `fills` the window alone, and any other under the header.

It links the open library's fonts, and titles the tab with the studio's name.

**Embedded**, its `BaseApp` is `contained`: the frame's root fills the element it's mounted in, and the pages scroll in
its `.studio-view` there. It leaves the tab's title to the app, and styles only its root, where a full page styles
`<body>`. The branding's accent is pegboard's
(`BaseApp`'s `accent`): what's picked and in focus across the studio's chrome, shaded to read in light and dark.

**`useLibraryReady.ts`.** A page can be drawn once the libraries are read. A library's page also waits for the app to be
read, its own app loaded and its own blocks added to that kit, once for each library.

**`useStylesheets.ts`** links the open library's fonts: its app's own stylesheet, and the one made from its uploads.

**`AppHeader.vue`.** While the open library's app is read (`waiting`), only the first pill shows. The others come in with
it at once, folded before they're painted. The pills hold:

- the mark and the studio's name, or the library's switcher;
- the library's `PageTabs`;
- the phone (`../feed/`), light or dark (one ⋯ menu when short of room), who's signed in with **Sign out**
  (`../signIn/`'s session, when there is one), and the place the open page's actions go.

Each pill, the tabs' highlight and each tab is named, to glide as the page changes.

**`AppLoader.vue`** fades in only after a moment, so a quick load never shows it.
