# stories-feed

A news feed drawing what's live of its library from the studio its install names: laid out by the library's first
layout whose rule holds for the reader (`pickLayout`), each story's widget loaded as it nears, a story opening on the story page installed beside it, and a page with
no Vue of its own drawing the same widgets.

| File                 | What it is                                                                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.html`, `src/` | The feed (`src/README.md`): what's live of the `stories` library, read through `useInstalledLibrary` (`@curlytail/releases/channels`) from the studio `curlytail/app.json` names, never from the feed's own config |
| `embed.html`         | Another team's page, with no Vue and no build: `/curlytail/element.js` from the install, a pull quote by id, a story its data picks, and four stories laid out by the home layout, each action heard by the page   |
| `vite.config.ts`     | `curlytail()` (`@curlytail/builds/vite`) installing the stories app beside the feed: its studio entry, the story page (`../story-page`), the element, and the feed as what a studio's phone shows of a library     |
| `public/_headers`    | What Pages sends with the install: any address may load it (the studio's), nothing keeps an old `app.json`, and a version's folder is kept for good, as it never changes                                           |

## Running it

```bash
npm run dev       # the feed on 5320, the app installed at /curlytail/ and rebuilt as you save, its app.json naming the studio's API on 5198
npm run build     # the feed in dist/, the app installed in dist/curlytail/ (STUDIO names the studio it's for)
npm run preview   # serves dist/ on 5321
npm test          # the feed with a studio answered in memory, and its build
```

The feed draws the library `stories`: in the studio on 5197, one by that name naming `http://localhost:5320/curlytail`
as its app, published and made live (`../../README.md`). A page opened with `?preview` (the studio's phone) may ask for
another, `?library=sport`, or for Preview, `&channel=preview`, and says so when what's live was made for another build
of the app than the one installed. Open the network tab and reload: `app.json`, then the studio's index and the
layouts, then one file for each kind of story as it nears, and none for the video, which no widget matches and the feed
draws its own way.

## Its install

`vite dev` builds the install with each save, `vite build` writes it into `dist/curlytail/`, each version's files in a
folder of their own, and `app.json` names the studio its libraries are published from: `STUDIO`, else `devStudio`
(the studio's API on this machine, 5198). It's the `app` site in `buildtools/deploy/sites.ts`, at `curlytail-app.pages.dev`, built with the live API as
`STUDIO`. A build of the feed is the same files wherever it's served: the studio it reads is the install's, so one
build goes to staging and production, each naming its own (`nameStudio`). `vp build --config
examples/stories/apps/feed/vite.config.ts` from the repo's root builds the same as `vp build` here (shipkit's `vueConfig(import.meta.url)`).

| File                                       | What it is                                                                                                                                      |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `curlytail/app.json`                       | What's installed: `{ format, id, name, version, base, studio, files, webviews, preview }`, its version a hash of its files, `base` their folder |
| `curlytail/element.js`                     | At an address that never changes: reads `app.json`, then defines `<curlytail-widget>` and `<curlytail-layout>` from the version it names        |
| `curlytail/<version>/studio/index.js`      | The kit's studio entry (`stories-kit/studio`, `defineApp({ id, name, kit, samples, widgets, layouts, context, webviews })`), one ES module      |
| `curlytail/<version>/studio/style.css`     | Its blocks' styles                                                                                                                              |
| `curlytail/<version>/studio/kit.json`      | What its kit can draw, which the studio checks a release against                                                                                |
| `curlytail/<version>/webviews/story-page/` | The story page (`../story-page`), its files from its own folder, and its `kit.json`, which the studio checks a release's story page against     |
| `curlytail/<version>/element/`             | The element's build, Vue and Curlytail in it, as the page around it may have neither                                                            |

The studio loads the kit from there: the kit is the app's, so it's released with the app, and the studio edits its
widgets with whatever the app has now. The studio entry is built without Vue and Curlytail: each import of them asks
the page that loads it for its own copy (`@curlytail/core/shared`), as a second Vue or Curlytail on one page would draw
nothing.
