# stories-feed

A news feed that draws its stories with a published Curlytail library, loading a widget only when a story needs it.

| File                    | What it is                                                                                                                                                                                                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `publish.ts`            | The publisher: checks every widget of `stories-kit` against the kit, refusing to publish if one has an error, then writes `createPublication`'s files to `public/published/` (which Vite serves at `/published/`), the index last. `public/published/` is made, not written, so `.gitignore` leaves it out. |
| `publishThroughVite.ts` | Runs `publish.ts` through Vite, as the kit holds Curlytail's `.vue` blocks, which Node can't import: `npm run publish-library`.                                                                                                                                                                             |
| `index.html`, `src/`    | The page: one `<Widget>` per sample story, drawn with the library loader's kit, which loads each widget the first time a story, or a widget inside one, needs it.                                                                                                                                           |
| `public/_headers`       | What Pages sends with the install: any address may load it (the studio's), nothing keeps an old `app.json`, and a version's folder is kept for good, as it never changes.                                                                                                                                   |

## Running it

```bash
npm run dev               # publishes, then serves the feed on 5320, its kit installed at /curlytail/ and rebuilt as you save
npm run build             # the feed in dist/, the kit installed in dist/curlytail/
npm run preview           # serves dist/ on 5321: a studio loads http://localhost:5321/curlytail
npm run publish-library   # publishes again: reload, and a widget whose JSON changed draws as it is now
npm test                  # the feed in happy-dom, its library served from memory
```

Open the network tab and reload: `index.json`, then one file for each kind of story on the page, and none for the
video, which no widget matches. Edit a widget's JSON in `stories-kit`, publish again, and only that widget's file has a
new name.

## With the studio

`npm run dev` installs the kit at `/curlytail/` too, rebuilt with each save to the kit, `app.json`'s version changing
with it. A library in the studio's own `npm run dev` names it as its app (Settings → Apps, or the page saying it names
none): `http://localhost:5320/curlytail`, and the studio reloads onto each new build. From the repo's root this is the
whole loop:

```bash
vp run --filter studio-app --filter stories-feed --parallel --log labeled dev
```

## Deployed, with its kit installed beside it

It's the `app` site in `buildtools/deploy/sites.ts`, at `curlytail-app.pages.dev`. Its build is given `VITE_PUBLISHED`,
the studio's `/published/stories/`, so the feed reads what the studio publishes rather than what `publish.ts` wrote;
unset, as in `npm run dev`, it reads its own `/published/` (`src/publishedBase.ts`).

`vp build` builds the feed, then installs the kit beside it, at `/curlytail/`, with `curlytail()` from `@curlytail/builds/vite`
(`vite.config.ts`). Its folder, page, `dist/` and the bundler's working folder are the config's own (`appFolder`, `packages/vite.app.ts`), so a script
elsewhere builds the same with it: `vp build --config examples/stories/apps/feed/vite.config.ts` from the repo's root.

| File                                               | What it is                                                                                                                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `curlytail/app.json`                               | What's installed: `{ format: 1, id: 'stories', name: 'Stories', version, base, studio, files }`, its version a hash of its files, `base` their folder, `files` every one of them |
| `curlytail/<version>/studio/index.js`              | The kit's studio entry (`stories-kit`'s `src/studio.ts`, `defineApp({ id, name, kit, samples, widgets, layouts, context, webviews })`), one ES module                            |
| `curlytail/<version>/studio/style.css`             | Its blocks' styles                                                                                                                                                               |
| `curlytail/<version>/studio/kit.json`              | What its kit can draw, which the studio checks a release against                                                                                                                 |
| `curlytail/<version>/webviews/story-page/kit.json` | What the story page's kit can draw, which the studio checks a release's story page against                                                                                       |

The studio loads the kit from there: the kit is the app's, so it's released with the app, and the studio edits its
widgets with whatever the app has now. The studio entry is built without Vue and Curlytail: each import of them asks
the page that loads it for its own copy (`@curlytail/core/shared`), as a second Vue or Curlytail on one page would draw
nothing.
