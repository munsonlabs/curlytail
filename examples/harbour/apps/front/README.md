# harbour-front

A stand-in for The Harbour Herald's front page, as the app had it before Curlytail: its bridge, its masthead and its
list of stories. Using the front page's Curlytail style (`harbour-curlytail`) is the one change that draws them with a
published library, and `curlytail()` in its `vite.config.ts` installs the Herald's app beside the page for a studio.

| File                 | What it is                                                                                                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `front.html`, `src/` | The page, the build's entry (`src/README.md`)                                                                                                                                                                  |
| `embed.html`         | The harbour trust's page, another site's, with no Vue and no build: `/front/curlytail/element.js` from the install, the tides by id and the webcam its story picks, each action heard by the page              |
| `vite.config.ts`     | `curlytail()` (`@curlytail/builds/vite`) installing the Herald's app at `front/curlytail/`, beside the page, where the site keeps it: the kit's studio entry, the story page (`../story-page`) and the element |
| `public/samples/`    | A sample live domain, `feed.json`: the stories the development bridge reads in a browser, as the native side would give them                                                                                   |

## Running it

```bash
npm run dev       # the front page on 5322, the app installed at /front/curlytail/ and rebuilt as you save, its app.json naming the studio's API on 5198
npm run build     # the site in dist/, the app installed in dist/front/curlytail/ for the studio STUDIO names
npm run preview   # serves dist/ on 5323, as the Herald's domain would
npm test          # its build, the embed page and the element, and where a story opens
```

The page draws the library its bridge names as its publication: `herald`, or `?publication=` in a browser; with
`?subscriber`, as a subscriber. Opened with `?preview` (the studio's phone does), `?library=` and `?channel=preview`
try another library or Preview. A story tapped opens on the story page installed beside the page.

## Its install

`vite dev` builds the install with each save, and `vite build` writes it into `dist/front/curlytail/`, each version's
files in a folder of their own and `app.json` naming the studio its libraries are published from: `STUDIO`, else
`devStudio` (the studio's API on this machine, 5198). Each version's folder never changes, so a host may cache it for good; `app.json` says which
version a page loads, so it's cached briefly, a minute at most. A build is the same files wherever it's served, but
for `app.json`'s studio: `../../README.md` says how one build goes to each environment.
