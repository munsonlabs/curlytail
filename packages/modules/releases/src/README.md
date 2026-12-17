# releases/src

Each file at the top is an entry or what one exports: `server.ts` is the server's part, `client.ts` its client, `channels/` what an app's page uses, `studio.ts` and `studio/` the studio's part.

| File or folder | What it holds                                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `server.ts`    | `releasesServer()`: its routes, and a library's summary                                                                                                      |
| `client.ts`    | `releasesClient(client, { kit, build, extensions })`: every route, a release naming the library's kept extensions, and what's on a channel as an app gets it |
| `channels/`    | The `./channels` entry: what an app's page draws what's published with                                                                                       |
| `studio.ts`    | The studio part: its Releases page, its parts on the overview, home and the layout editor, the editor's plugin and the `releases` service                    |
| `studio/`      | The studio part's parts                                                                                                                                      |
| `server/`      | The server part's parts: a publication checked, a release written and read, the build check, channels, putting back                                          |
| `paths.ts`     | Where the module answers, `/api/releases/`, and where a channel's index and a published file are                                                             |
| `versions.ts`  | A build as people read it: `shortVersion`, `versionName`                                                                                                     |
| `types/`       | A release, its look and changes, and the little of the server and other modules it reads                                                                     |
