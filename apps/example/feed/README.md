# example-feed

The example's feed, and the deployed demo: one timeline of the bridge's stories.

- Each story is drawn by the widget its data matches, and each story's widget is loaded as it nears.
- The page is laid out by the library's first layout whose rule holds for the reader (`pickLayout`).
- The next page of the feed is asked for as the reader nears the end.
- A story opens on the story page installed beside the feed.
- It has no header and no background of its own: it's an app embedded in another, which brands the page round it.

| File                 | What it is                                                                      |
| -------------------- | ------------------------------------------------------------------------------- |
| `index.html`, `src/` | The feed (`src/README.md`): what's live of the library the bridge names         |
| `embed.html`         | Another team's page, with no Vue and no build, drawing widgets from the install |
| `vite.config.ts`     | `curlytail()` (`@curlytail/builds/vite`) installing the app beside the feed     |
| `sampleFeed.ts`      | `sampleFeed()`, the kit's samples as a live domain at `/samples/`               |
| `public/_headers`    | What Pages sends with the install                                               |

**The feed** draws the library the bridge names, or `example` when it names none. It reads it through
`useInstalledLibrary` (`@curlytail/releases/channels`), from the studio that `curlytail/app.json` names.

**`embed.html`** loads `/curlytail/element.js` from the install. It draws the tides by id, a story its data picks, and
four stories laid out by the front page's layout. The page hears each action.

**`vite.config.ts`** installs the app's studio entry, the story page (`../story-page`) and the element. It installs the
feed as what a studio's phone shows of a library, and serves the sample feed.

**`sampleFeed.ts`** writes `feed.json`, then `feed-2.json` and on, fifteen stories each, each naming the next. It also
writes `editions.json`. The dev server serves them, and the build writes them in.

**`public/_headers`** lets any address load the install, such as the studio's. Nothing keeps an old `app.json`, and a
version's folder is kept for good, as it never changes.

## Running it

```bash
npm run dev       # the feed on 5320, the app installed at /curlytail/ and rebuilt as you save, its app.json naming the studio's API on 5198
npm run build     # the feed in dist/, the app installed in dist/curlytail/ (STUDIO names the studio it's for)
npm run preview   # serves dist/ on 5321
npm test          # the feed with a studio answered in memory, read to its end; where a story opens; and its build
```

`npm run dev:example` from the repo's root runs it beside the studio, its API and the newsroom (`../README.md`). Open the network tab
and reload. First comes `app.json`, then the studio's index, the layouts and the library's components. Then one file
comes for each kind of story as it nears. Scroll to the end and `samples/feed-2.json` comes, then the next, until the
last.

## Its install

`vite dev` builds the install with each save. `vite build` writes it into `dist/curlytail/`, each version's files in a
folder of their own. `app.json` names the studio its libraries are published from: `STUDIO`, else `devStudio` (the
studio's API on this machine, 5198).

It's the `app` site in `buildtools/deploy/sites.ts`, at `curlytail-app.pages.dev`, built with the live API as `STUDIO`.
A build of the feed is the same files wherever it's served, except its samples, which are dated from when it's built.
The studio it reads is the install's, so one build goes to staging and production, each naming its own (`nameStudio`,
`../scripts/`).

`vp build --config apps/example/feed/vite.config.ts` from the repo's root builds the same as `vp build` here (shipkit's
`vueConfig(import.meta.url)`).

| File                                       | What it is                                                                                |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `curlytail/app.json`                       | What's installed: `{ format, id, name, version, base, studio, files, webviews, preview }` |
| `curlytail/element.js`                     | The element, at an address that never changes                                             |
| `curlytail/<version>/studio/index.js`      | The kit's studio entry (`example-kit/studio`), one ES module                              |
| `curlytail/<version>/studio/style.css`     | Its blocks' styles                                                                        |
| `curlytail/<version>/studio/kit.json`      | What its kit can draw, which the studio checks a release against                          |
| `curlytail/<version>/webviews/story-page/` | The story page (`../story-page`), its files from its own folder, and its `kit.json`       |
| `curlytail/<version>/element/`             | The element's build, with Vue and Curlytail in it                                         |

- In `app.json`, the version is a hash of the files, and `base` is their folder.
- `element.js` reads `app.json`, then defines `<curlytail-widget>` and `<curlytail-layout>` from the version it names.
- The studio entry is `defineApp({ id, name, kit, samples, widgets, layouts, context, webviews })`.
- The studio checks a release's story page against the story page's `kit.json`.
- The element's build carries Vue and Curlytail, as the page around it may have neither.

The studio loads the kit from there. The kit is the app's, so it's released with the app, and the studio edits its
widgets with whatever the app has now. The studio entry is built without Vue and Curlytail. Each import of them asks
the page that loads it for its own copy (`@curlytail/core/shared`), as a second Vue or Curlytail on one page would draw
nothing.
