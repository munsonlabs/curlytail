# sdk/src/api

The `./api` entry: what the server, its client and every module's server part share, as plain data and functions. A
path is written once, here, with its parts' names (`:library`), so the two sides can't drift apart.

| File           | What it is                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------- |
| `api.ts`       | `PATHS`, every path the server answers, with `fillPath`, `apiPaths` and channels' files         |
| `routes.ts`    | `SERVER_ROUTES`, each route the server registers, as data; `routeFor`                           |
| `matchPath.ts` | `matchPath(pattern, path)`: a path's `:name` parts and `*` rest, or nothing when it doesn't fit |
| `roles.ts`     | `ROLES`, a viewer, an editor and a publisher, and how they compare                              |
| `parts.ts`     | A library's id (`LIBRARY_ID`), its webviews, each a part of it, and what a webview's page draws |
| `webview.ts`   | `defineWebview`: what a webview adds to the app's kit and its parts, for its page and studio    |
| `samples.ts`   | A library's samples as kept, `{ feeds, list }`                                                  |
| `pages.ts`     | `pageAt`: an app's page at a library and channel, or the drafts                                 |
| `preview.ts`   | What the studio and a framed page say to each other                                             |
| `fonts.ts`     | A library's own fonts: a face guessed from a file's name, checked, and their stylesheet         |
| `images.ts`    | A library's own images: the kinds kept, the most bytes one has, and an image's name             |
| `files.ts`     | `fileEnding`, `bytesAsBase64`, and `keptFileName`, the name an upload is kept under             |
| `drafted.ts`   | `DRAFTED_KINDS`, what a library keeps a revision of: its drafts, look and layouts               |

## Changing it

- `matchPath` is the one reading of a route's path, the server's router's and `routeFor`'s. `:name` takes one part,
  decoded and never empty; a `*` at the end takes the rest, never empty.
- `SERVER_ROUTES` gives each route the least role it needs and an example body. A server test holds the server to it.
- A new route is written in seven places, these files among them:
  [Adding a route](../../../server/src/routes/README.md#adding-a-route) lists them.
- Each role does what the one before does, and more. `roleRefusal` says why something's refused, in a sentence.
- What the server's routes answer with is typed in `../types/`, and exported here.
