# releases/src

Each file at the top is an entry or what one exports: `server.ts` is the server's part.

| File or folder | What it holds                                                                               |
| -------------- | ------------------------------------------------------------------------------------------- |
| `server.ts`    | `releasesServer()`: its routes                                                              |
| `server/`      | The server part's parts: a publication checked, a release written and read, the build check |
| `paths.ts`     | Where the module answers, `/api/releases/`                                                  |
| `versions.ts`  | A build as people read it: `shortVersion`, `versionName`                                    |
| `types/`       | A release, its look and changes, and the little of the server and other modules it reads    |
