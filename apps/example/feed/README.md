# example-feed

The example's feed, and the deployed demo: one timeline of the bridge's stories, each drawn by the widget its data
matches and laid out by the library's first layout whose rule holds for the reader (`pickLayout`), each story's widget
loaded as it nears, the next page of the feed asked for as the reader nears the end, and a story opening on the story
page installed beside it.

| File                 | What it is                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/` | The feed (`src/README.md`): what's live of the library the bridge names (`example` when it names none), read through `useInstalledLibrary` (`@curlytail/releases/channels`) from the studio `curlytail/app.json` names          |
| `embed.html`         | Another team's page, with no Vue and no build: `/curlytail/element.js` from the install, the tides by id, a story its data picks, and four stories laid out by the front page's layout, each action heard by the page           |
| `vite.config.ts`     | `curlytail()` (`@curlytail/builds/vite`) installing the app beside the feed: its studio entry, the story page (`../story-page`), the element, and the feed as what a studio's phone shows of a library; and the sample feed     |
| `sampleFeed.ts`      | `sampleFeed()`, the kit's samples as a live domain at `/samples/`: `feed.json`, then `feed-2.json` and on, fifteen stories each, each naming the next, and `editions.json`; served by the dev server and written into the build |
| `public/_headers`    | What Pages sends with the install: any address may load it (the studio's), nothing keeps an old `app.json`, and a version's folder is kept for good, as it never changes                                                        |

## Running it

```bash
npm run dev       # the feed on 5320, the app installed at /curlytail/ and rebuilt as you save, its app.json naming the studio's API on 5198
npm run build     # the feed in dist/, the app installed in dist/curlytail/ (STUDIO names the studio it's for)
npm run preview   # serves dist/ on 5321
npm test          # the feed with a studio answered in memory, read to its end; where a story opens; and its build
```

`npm run dev:example` from the repo's root runs it beside the studio and its API (`../README.md`). Open the network tab
and reload: `app.json`, then the studio's index, the layouts and the library's components, then one file for each kind
of story as it nears; scroll to the end and `samples/feed-2.json` comes, then the next, until the last.

## Its install

`vite dev` builds the install with each save, `vite build` writes it into `dist/curlytail/`, each version's files in a
folder of their own, and `app.json` names the studio its libraries are published from: `STUDIO`, else `devStudio`
(the studio's API on this machine, 5198). It's the `app` site in `buildtools/deploy/sites.ts`, at
`curlytail-app.pages.dev`, built with the live API as `STUDIO`. A build of the feed is the same files wherever it's
served, but for its samples, dated from when it's built: the studio it reads is the install's, so one build goes to
staging and production, each naming its own (`nameStudio`, `../scripts/`). `vp build --config
apps/example/feed/vite.config.ts` from the repo's root builds the same as `vp build` here (shipkit's
`vueConfig(import.meta.url)`).

| File                                       | What it is                                                                                                                                      |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `curlytail/app.json`                       | What's installed: `{ format, id, name, version, base, studio, files, webviews, preview }`, its version a hash of its files, `base` their folder |
| `curlytail/element.js`                     | At an address that never changes: reads `app.json`, then defines `<curlytail-widget>` and `<curlytail-layout>` from the version it names        |
| `curlytail/<version>/studio/index.js`      | The kit's studio entry (`example-kit/studio`, `defineApp({ id, name, kit, samples, widgets, layouts, context, webviews })`), one ES module      |
| `curlytail/<version>/studio/style.css`     | Its blocks' styles                                                                                                                              |
| `curlytail/<version>/studio/kit.json`      | What its kit can draw, which the studio checks a release against                                                                                |
| `curlytail/<version>/webviews/story-page/` | The story page (`../story-page`), its files from its own folder, and its `kit.json`, which the studio checks a release's story page against     |
| `curlytail/<version>/element/`             | The element's build, Vue and Curlytail in it, as the page around it may have neither                                                            |

The studio loads the kit from there: the kit is the app's, so it's released with the app, and the studio edits its
widgets with whatever the app has now. The studio entry is built without Vue and Curlytail: each import of them asks
the page that loads it for its own copy (`@curlytail/core/shared`), as a second Vue or Curlytail on one page would draw
nothing.
