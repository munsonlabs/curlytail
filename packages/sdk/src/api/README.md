# sdk/src/api

The `./api` entry: what the server, its client and every module's server part share, as plain data and functions. A
path is written once, here, with its parts' names (`:library`), so the two sides can't drift apart.

| File         | What it is                                                                                                                                                                                                                                          |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api.ts`     | `PATHS`, every path the server answers; `fill`, a path's parts filled in, encoded; `apiPaths`, one function each; channels' files                                                                                                                   |
| `routes.ts`  | `SERVER_ROUTES`: each route the server registers, grouped, with what it does, the least role it needs and an example body; a server test holds it to them; `routeFor`, the route a call goes to (`PUT /api/libraries/news/layouts`) in such a table |
| `roles.ts`   | `ROLES`, a viewer, an editor and a publisher, each doing what the one before does and more; `roleAtLeast`, `highestRole`, and `roleRefusal`, why something's refused or off, in a sentence                                                          |
| `parts.ts`   | A library's id (`LIBRARY_ID`), and its webviews, each a part of it (`news.player`): `partOf`, `ownerOf`                                                                                                                                             |
| `samples.ts` | A library's samples as kept, `{ feeds, list }`: feeds with ids of their own, samples merged, what to keep                                                                                                                                           |
| `pages.ts`   | `pageAt`: an app's page at a library and channel (or the drafts), `{library}` and `{feed}` filled in, what the page already asks kept                                                                                                               |
| `preview.ts` | What the studio and a framed page say to each other: the drafts (`postDrafts`: widgets, look, icons, layouts and kept extensions), the pointer's mode, what a click picked; `PageChannel`, a channel or the drafts                                  |
| `fonts.ts`   | A library's own fonts: a face guessed from a file's name, checked, and the stylesheet made from them                                                                                                                                                |
| `images.ts`  | A library's own images: the kinds kept, and an image's name                                                                                                                                                                                         |
| `files.ts`   | `fileEnding`, how a file's name ends                                                                                                                                                                                                                |

It also exports, as types, what the server's routes answer with (`../types/`): a library as listed, summed up or
trashed, an image, a library's fonts, a snapshot and its history, who's signed in (`SignedInAs`), and who a library is shared with (`LibraryAccess`, each `Share` a who and a role).
