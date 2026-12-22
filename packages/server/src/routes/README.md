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
- A library's preview files, made from its samples, are open under `/published/samples/` as its widgets are: a sample
  from a feed behind a login is anyone's who has the address.

| File           | What it answers                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `published.ts` | `GET /published/<name>` for any app, and `PUT /api/published/<name>` for a file outside every library's |
| `libraries.ts` | `/api/libraries`: listing, summary, making, deleting to the trash, and restoring                        |
| `drafting.ts`  | A library's drafts, layouts and look with their revisions, its icon set and samples                     |
| `history.ts`   | A library's snapshots, newest first, one of them, and one made the drafts again                         |
| `preview.ts`   | `PUT` a library's preview files, and `GET /published/samples/<library>/<name>`                          |
| `settings.ts`  | `/api/settings`, the studio's own: its addresses and branding                                           |
| `uploaded.ts`  | A library's uploaded images and fonts as apps load them, open                                           |
| `images.ts`    | `GET`, `POST` and `DELETE` a library's images (`/api/libraries/<library>/images`)                       |
| `fonts.ts`     | `GET` and `PUT` a library's fonts, and `POST` and `DELETE` its font files                               |
| `access.ts`    | `GET /api/me`, and `GET` and `PUT /api/libraries/<library>/access`                                      |
| `health.ts`    | `GET /api/health`, whether the server and its storage answer, open as what's published is               |

- `GET /published/` is open to any app. `PUT` stores JSON only, and only a file of the studio's own (the deploy's
  check), never one in a library's folder: a library's files are published by its releases.
- A release's files (`<library>/versions/<n>/…`) and a file named by its hash are sent `immutable` (`nameNeverChanges`).
  Any other, a channel's index first, is sent `no-cache`, so an app always asks for the newest.
- An uploaded SVG is sandboxed, so opened on its own it runs nothing. `fonts.css` is made again as the fonts change,
  and a library with no fonts answers an empty one, so a page's element links it without asking first.
- Drafts, layouts and look are answered with their revision, and a save from an older one is refused 409.

## Adding a route

A route is written in seven places:

1. Its path in the sdk's `PATHS` (`sdk/src/api/api.ts`).
2. A function filling that path in, in `apiPaths` beside it.
3. An entry in the sdk's `SERVER_ROUTES` (`sdk/src/api/routes.ts`), with the least role it needs and an example body.
4. What it answers, in a file here.
5. That file's function called in `handler.ts`, before any route whose path would match first.
6. A function for it in the client, in `studioClient.ts` or `draftingClient.ts`.
7. The `PATHS` and `createClient` blocks on the docs' API pages, which are written by hand.

The server's tests catch a path that isn't in `PATHS`, and a route registered other than as `SERVER_ROUTES` lists it.
Nothing catches a missing `apiPaths` function, client function or docs block.
