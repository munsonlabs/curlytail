# extensions/src

Each file at the top is an entry or what one exports: `server.ts` is the server's part, `client.ts` its client, `studio.ts` and `studio/` the studio's part.

| File or folder | What it holds                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `server.ts`    | `extensionsServer({ fetch })`: its routes, its published files and the `extensions` service                            |
| `client.ts`    | `extensionsClient(client)`: every route, a zip added through `upload.ts`, and the folders a release names              |
| `upload.ts`    | `addExtension`: a zip unzipped in the page and sent as its files, a zip's address fetched by the server, or a dev link |
| `paths.ts`     | Where the module answers, `/api/extensions/`, and `keptPath`, a kept copy's folder as a release names it               |
| `server/`      | The server part's parts                                                                                                |
| `studio.ts`    | Its studio part (`defineModule`): the Extensions page in a library's menu, and the `extensions` service                |
| `studio/`      | The studio part's parts: the page, its cards, adding one, the example, and a library's extensions added to a kit       |
| `types/`       | An extension on a library's list, a kept copy's manifest, and the little of the server's store it reads                |
