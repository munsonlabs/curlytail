# extensions/src

Each file at the top is an entry or what one exports. `server.ts` is the server's part, `client.ts` its client, and
`studio.ts` and `studio/` the studio's part.

| File or folder | What it holds                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| `server.ts`    | `extensionsServer({ fetch, onThisMachine })`: its routes, its published files and the `extensions` service          |
| `client.ts`    | `extensionsClient(client)`: every route, a zip added through `upload.ts`, and the folders a release names           |
| `upload.ts`    | `addExtension`: a zip unzipped in the page, a zip's address the server fetches, or a dev link                       |
| `paths.ts`     | Where the module answers, `/api/extensions/`: each route's path, and a kept copy's folder                           |
| `routeList.ts` | `EXTENSIONS_ROUTES`: its routes, each with the least role it needs                                                  |
| `server/`      | The server part's parts                                                                                             |
| `studio.ts`    | Its studio part (`defineModule`): the Extensions page in a library's menu, its routes, and the `extensions` service |
| `studio/`      | The studio part's parts: the page, its cards, adding one, the example, and extensions added to a kit                |
| `types/`       | An extension on a library's list, a kept copy's manifest, and the little of the server's store it reads             |

**`upload.ts`.** A zip unzipped in the page is sent as its files.

**`paths.ts`.** `EXTENSIONS_PATHS` are each route's path with its parts named, and `extensionPaths` fills them in.
`keptPath` is a kept copy's folder as a release names it.

**`routeList.ts`.** The routes are for the studio's API page and `access.canCall`. A test holds them to the server's.
