# releases/src

Each file at the top is an entry, or what one exports. `server.ts` is the server's part and `client.ts` its client.
`channels/` is what an app's page uses, and `studio.ts` with `studio/` is the studio's part.

| File or folder | What it holds                                                                            |
| -------------- | ---------------------------------------------------------------------------------------- |
| `server.ts`    | Its server part: its routes, and a library's summary                                     |
| `client.ts`    | `releasesClient(client, { kit, build, extensions })`, every route over the client        |
| `channels/`    | The `./channels` entry: what an app's page draws what's published with                   |
| `studio.ts`    | The studio part, put together                                                            |
| `studio/`      | The studio part's parts                                                                  |
| `server/`      | The server part's parts                                                                  |
| `paths.ts`     | Where the module answers, `/api/releases/`, route by route                               |
| `routeList.ts` | `RELEASES_ROUTES`: its routes, each with the least role it needs                         |
| `versions.ts`  | A build as people read it: `shortVersion`, `versionName`                                 |
| `types/`       | A release, its look and changes, and the little of the server and other modules it reads |

**`client.ts`** has every route. A release it sends names the library's kept extensions, and it reads what's on a
channel as an app gets it.

**`studio.ts`** gives the Releases page, its parts on the overview, home and the layout editor, its routes, the
editor's plugin and the `releases` service.

**`server/`** checks a publication, writes and reads a release, checks it against a build, points channels and puts a
release back.

**`paths.ts`** has each route's path with its parts named (`RELEASES_PATHS`), and filled in (`releasePaths`). It also
says where a channel's index and a published file are.

**`routeList.ts`** is for the studio's API page and `access.canCall`. A test holds it to the server's routes.
