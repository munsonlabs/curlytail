# server/src/routes

What each route answers. Each is registered on the handler's router by method and path, and every path is in the sdk's
`PATHS`.

- A `:name` in a path is one part of it, given to the route decoded in `params`. A `*` at its end is the rest.
- The first route registered that matches answers. So a path of its own (`/published/:library/fonts.css`) goes before
  one that takes anything there (`/published/*`).
- Each route is given the request's Storage, and the store over it. A route about a library asks `knownLibrary` (the
  sdk's) first, which answers 404 naming one that isn't there.
- Each is registered with the least role it needs, checked before it answers: a viewer for a `GET`, and an editor for
  any other, unless it says.

| File           | What it answers                                                                      |
| -------------- | ------------------------------------------------------------------------------------ |
| `published.ts` | `GET /published/<name>` for any app, and `PUT /api/published/<name>` for a file outside every library's |
| `libraries.ts` | `/api/libraries`: listing, summary, making, deleting to the trash, and restoring     |
| `drafting.ts`  | A library's drafts, layouts and look with their revisions, its icon set and samples  |
| `history.ts`   | A library's snapshots, newest first, one of them, and one made the drafts again      |
| `preview.ts`   | `PUT` a library's preview files, and `GET /published/samples/<library>/<name>`       |
| `settings.ts`  | `/api/settings`, the studio's own: its addresses and branding                        |
| `uploaded.ts`  | A library's uploaded images and fonts as apps load them, open                        |
| `images.ts`    | `GET`, `POST` and `DELETE` a library's images (`/api/libraries/<library>/images`)    |
| `fonts.ts`     | `GET` and `PUT` a library's fonts, and `POST` and `DELETE` its font files            |
| `access.ts`    | `GET /api/me`, and `GET` and `PUT /api/libraries/<library>/access`                   |
| `health.ts`    | `GET /api/health`, whether the server and its storage answer                         |

**`published.ts`.** `GET` is open to any app (CORS open, by `cors.ts`). `PUT` stores JSON only, under a name of letters,
digits and dashes. It may have folders before it and a hash after a dot (`sample/widgets/sample.k3x9.json`), or be a
channel's index, a webview's among them (`news/index.story-page.preview.json`).

- A release's files (`<library>/versions/<n>/…`) and a file named by its hash never change. They're sent cached for good
  (`public, max-age=31536000, immutable`, `neverChanges`).
- Any other, a channel's index first (`index.json`, `index.preview.json`, a webview's `index.<webview>.json`), is sent
  `no-cache`, so an app always asks for the newest.

**`libraries.ts`.** The list holds those shared with whoever asks, each with how many widgets it has and their role in
it. `summary` is every one with its drafts, samples, look and webviews' parts at once. Making one refuses a bad id in a
sentence. It also answers the trash, and bringing a library back from it.

**`drafting.ts`.** Drafts, layouts and look are each answered with their revision, and a save sent with an older one is
refused (409, in a sentence). The icon set and samples are checked, and each saved whole.

**`preview.ts`.** Each is open, and never kept.

**`settings.ts`.** They're checked, and a problem is answered 400 in a sentence.

**`uploaded.ts`.**

- `/published/<library>/images/<file>` and `/published/<library>/fonts/<file>` are cached for good, as each name has
  its fingerprint.
- An image that's an SVG is sandboxed, so opened on its own it runs nothing.
- `/published/<library>/fonts.css` is made again as the fonts change, and sent `no-cache`.

**`images.ts` and `fonts.ts`.** Each answers them as they now are, images newest first. A library's fonts are the app's
own stylesheet's address, and what each file is a font of.

**`access.ts`.** `GET /api/me` answers who's signed in, their role across the studio, whether they're an admin, and
whether roles are on. `/api/libraries/<library>/access` is who a library's shared with, checked, and kept with each name
once.
