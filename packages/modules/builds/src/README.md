# builds/src

Each file at the top is an entry or what one exports. `index.ts` reads an install. `app.ts` is `defineStudioEntry`, importing
only `appId.ts` and core, which a studio entry shares with the studio rather than carrying it. `server.ts` and `studio.ts` are the server's part and the studio's. `vite/` is
the `./vite` entry, everything Node.

| File or folder       | What it holds                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `appJson.ts`         | `readAppJson`, `app.json` as this Curlytail reads it or why not; `APP_JSON_FORMAT`                         |
| `installedApp.ts`    | What the page and Node share in loading an install: `baseOf`, `appFrom` and the studio entry's name        |
| `previewPage.ts`     | `previewPage` and `previewAt`, the page a phone preview opens for a library                                |
| `appList.ts`         | A library's apps as a list, read and changed                                                               |
| `buildsClient.ts`    | `buildsClient(client)`: the module's routes over the studio's client                                       |
| `paths.ts`           | Where the module answers, `/api/builds/`: `BUILDS_PATHS` and `buildsPaths`                                 |
| `routeList.ts`       | `BUILDS_ROUTES`: its routes, each with the least role it needs                                             |
| `server.ts`          | `buildsServer({ suggested, fetch, onThisMachine })`: its routes and the `builds` service                   |
| `studio.ts`          | `buildsStudio({ followInstalls })`: its parts, its routes and the `app` service; `builtInApp`              |
| `studio/`            | The studio part's parts: the app loaded, the `app` service, Settings → Apps, pills, `app-missing`          |
| `server/`            | The server part's parts: each library's apps read and named, the routes, an address read                   |
| `app.ts`             | `defineStudioEntry`: an app's studio entry checked, each webview's kit the app's and what it adds          |
| `appId.ts`           | `APP_ID`, what an app's id and a webview's may be, for `defineStudioEntry`, the Vite plugin and `app.json` |
| `element/`           | The `./element` entry: `defineInstallElement`                                                              |
| `node/`              | The `./node` entry: `loadAppInNode`, `buildsClient`, `editedApp` and `withEditedAt`                        |
| `deploy/`            | The `./deploy` entry, in Node: `checkInstall` and `nameStudio`                                             |
| `localStudio.ts`     | `isLocalStudio(address)`: a studio on this machine, one readers elsewhere can't reach                      |
| `optionalEntries.ts` | `OPTIONAL_ENTRIES`: core's icon and video entries, which a studio shares with an app's studio entry        |
| `types/`             | The module's shared types                                                                                  |
| `vite/`              | `curlytail`, the Vite plugin, and its parts                                                                |

- `appJson.ts` reads format 0 too, making its webview ids into pages.
- `installedApp.ts` is what the studio's page (`studio/loadApp.ts`) and Node (`node/loadAppInNode.ts`) share in loading an
  install: where a version's files are (`baseOf`, which the server reads by too) and the app made of its entry. How the
  entry's run is each side's own.
- `routeList.ts` is for the studio's API page and `access.canCall`. A test holds it to the server's routes.
