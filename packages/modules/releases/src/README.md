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
| `look.ts`      | A release's look as both halves compare it: `themeText`, `iconsText`                     |
| `types/`       | A release, its look and changes, and the little of the server and other modules it reads |

- `client.ts` names the library's kept extensions in a release it sends.
- `look.ts` reads the same tokens in another order as the same theme, and an icon set as only what's set of it.
- `paths.ts` has each route's path with its parts named (`RELEASES_PATHS`) and filled in (`releasePaths`), and where a
  channel's index and a published file are.
- `routeList.ts` is for the studio's API page and `access.canCall`. A test holds it to the server's routes.
