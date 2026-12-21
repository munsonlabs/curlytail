# sdk/src/api

The `./api` entry: what the server, its client and every module's server part share, as plain data and functions. A
path is written once, here, with its parts' names (`:library`), so the two sides can't drift apart.

| File           | What it is                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------- |
| `api.ts`       | `PATHS`, every path the server answers, with `fill`, `apiPaths` and channels' files             |
| `routes.ts`    | `SERVER_ROUTES`, each route the server registers, as data; `routeFor`                           |
| `matchPath.ts` | `matchPath(pattern, path)`: a path's `:name` parts and `*` rest, or nothing when it doesn't fit |
| `roles.ts`     | `ROLES`, a viewer, an editor and a publisher, and how they compare                              |
| `parts.ts`     | A library's id (`LIBRARY_ID`), its webviews, each a part of it, and what a webview's page draws |
| `samples.ts`   | A library's samples as kept, `{ feeds, list }`                                                  |
| `pages.ts`     | `pageAt`: an app's page at a library and channel, or the drafts                                 |
| `preview.ts`   | What the studio and a framed page say to each other                                             |
| `fonts.ts`     | A library's own fonts: a face guessed from a file's name, checked, and their stylesheet         |
| `images.ts`    | A library's own images: the kinds kept, and an image's name                                     |
| `files.ts`     | `fileEnding`, how a file's name ends                                                            |

- **`api.ts`.** `fill` fills in a path's parts, encoded. `apiPaths` is one function for each path.
- **`routes.ts`.** The routes are grouped, each with what it does, the least role it needs and an example body. A server
  test holds the server to them. `routeFor` finds the route a call goes to (`PUT /api/libraries/news/layouts`) in such
  a table.
- **`matchPath.ts`** is the one reading of a route's path, the server's router's and `routeFor`'s. `:name` takes one
  part, decoded and never empty; a `*` at the end takes the rest, which mustn't be empty.
- **`roles.ts`.** Each role does what the one before does, and more. `roleAtLeast` and `highestRole` compare them.
  `roleRefusal` says why something's refused or off, in a sentence.
- **`parts.ts`.** `partOf` and `ownerOf` go between a webview and its library.
- **`samples.ts`.** Feeds have ids of their own. It also merges samples, and says what to keep.
- **`pages.ts`.** `{library}` and `{feed}` are filled in, and what the page already asks is kept.
- **`preview.ts`.** The studio sends the drafts (`postDrafts`: widgets, look, icons, layouts and kept extensions). They
  also say the pointer's mode, and what a click picked. `PageChannel` is a channel or the drafts.

It also exports, as types, what the server's routes answer with (`../types/`):

- a library as listed, summed up or trashed;
- an image, a library's fonts, and a snapshot and its history;
- who's signed in (`SignedInAs`);
- who a library is shared with (`LibraryAccess`, each `Share` a who and a role).
