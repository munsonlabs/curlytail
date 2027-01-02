# example-app

The example app's page, and the deployed demo: one timeline of the bridge's stories, each drawn by the widget its
data matches, with the app's install beside it at `/curlytail/`.

| File                 | What it is                                                                      |
| -------------------- | ------------------------------------------------------------------------------- |
| `index.html`, `src/` | The page (`src/README.md`): what's live of the library the bridge names         |
| `embed.html`         | Another team's page, with no Vue and no build, drawing widgets from the install |
| `vite.config.ts`     | `curlytail()` (`@curlytail/studio/vite`) installing the app beside the page     |
| `sampleFeed.ts`      | `sampleFeed()`, the kit's samples as a live domain at `/samples/`               |
| `public/_headers`    | What Pages sends with every page, and with the install                          |

```bash
npm run dev       # the page on 5320, the app installed at /curlytail/ and rebuilt as you save, naming the API on 5198
npm run build     # the page in dist/, the app installed in dist/curlytail/ for the studio STUDIO names
npm run preview   # serves dist/ on 5321
npm test          # the page with a studio answered in memory, read to its end; where a story opens; and its build
```

| Parameter       | What it does                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `?subscriber`   | Reads as a subscriber: a locked story opens, and the day's edition comes first after the search |
| `?view=front`   | Shows the page as the front page's grid, laid out by the front page's layout                    |
| `?devtools`     | Puts a panel over the page for being a subscriber or not, as the native side would say          |
| `?publication=` | Names another library than `example`                                                            |
| `?preview`      | Opens it as the studio's phone does, `?library=` trying another and `?channel=preview` Preview  |
| `?live_domain=` | Where the pretend native side reads the feed's pages, else `/samples/`; in a development build  |

## Changing it

- It has no header and no background of its own: it's an app embedded in another, which brands the page round it.
- The stories' feed is served a page at a time: `feed.json`, then each page's `next`, relative to it. What the timeline opens
  with is all in the first page, so nothing arrives above the reader later.
- `sampleFeed.ts` writes fifteen stories a page and `editions.json`, dated as they're built. The dev server serves
  them, and the build writes them in.
- `vite.config.ts` installs the studio entry (`example-kit/studio`), the article page and the element. `app.json` names
  `STUDIO`, else `devStudio`, the API on 5198. It's the `app` site in `buildtools/deploy/sites.ts`.
- `app.json`'s version is a hash of the files, and a version's folder never changes, so `_headers` keeps it for good
  and never keeps `app.json`. Any address may load the install, such as the studio's.
- The studio entry is built without Vue and Curlytail: each import asks the page for its own copy
  (`@curlytail/core/shared`), as a second Vue on one page would draw nothing. The element's build carries both.
- Its pages name each chunk in an import map, so a change renames only the chunks it changed. The install under
  `/curlytail/` is built apart and needs none, so any page can load it.
- `embed.html` loads `/curlytail/element.js`, which reads `app.json` and defines the elements from the version it names.
- `vp build --config apps/example/app/vite.config.ts` from the root builds the same (shipkit's `vueConfig`).
