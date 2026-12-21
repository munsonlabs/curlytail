# builds/src

Each file at the top is an entry or what one exports. `index.ts` reads an install. `app.ts` is `defineApp`, importing
nothing but `appId.ts`, as a studio entry carries it. `server.ts` and `studio.ts` are the server's part and the studio's. `vite/` is
the `./vite` entry, everything Node.

| File or folder       | What it holds                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `appJson.ts`         | `readAppJson`, `app.json` as this Curlytail reads it or why not; `APP_JSON_FORMAT`                  |
| `installedApp.ts`    | What the page and Node share in loading an install: `baseOf`, `appFrom` and the studio entry's name |
| `previewPage.ts`     | `previewPage` and `previewAt`, the page a phone preview opens for a library                         |
| `appList.ts`         | A library's apps as a list, read and changed                                                        |
| `buildsClient.ts`    | `buildsClient(client)`: the module's routes over the studio's client                                |
| `paths.ts`           | Where the module answers, `/api/builds/`: `BUILDS_PATHS` and `buildsPaths`                          |
| `routeList.ts`       | `BUILDS_ROUTES`: its routes, each with the least role it needs                                      |
| `server.ts`          | `buildsServer({ suggested, fetch, onThisMachine })`: its routes and the `builds` service            |
| `studio.ts`          | `buildsStudio({ followInstalls })`: its parts, its routes and the `app` service; `builtInApp`       |
| `studio/`            | The studio part's parts: the app loaded, the `app` service, Settings → Apps, pills, `app-missing`   |
| `server/`            | The server part's parts: each library's apps read and named, the routes, an address read            |
| `app.ts`             | `defineApp`: an app's studio entry checked, a sentence for its first wrong key                      |
| `appId.ts`           | `APP_ID`, what an app's id and a webview's may be, for `defineApp`, the Vite plugin and `app.json`  |
| `element/`           | The `./element` entry: `defineInstallElement`                                                       |
| `node/`              | The `./node` entry: `kitFromApp`, `buildsClient`, `editedApp` and `withEditedAt`                    |
| `deploy/`            | The `./deploy` entry, in Node: `checkInstall` and `nameStudio`                                      |
| `localStudio.ts`     | `isLocalStudio(address)`: a studio on this machine, one readers elsewhere can't reach               |
| `optionalEntries.ts` | `OPTIONAL_ENTRIES`: core's icon and video entries, which a studio shares with an app's studio entry |
| `types/`             | The module's shared types                                                                           |
| `vite/`              | `curlytail`, the Vite plugin, and its parts                                                         |

- **`appJson.ts`** makes format 0's webview ids into pages.
- **`installedApp.ts`** is the part of loading an app the studio's page (`studio/loadApp.ts`) and Node
  (`node/kitFromApp.ts`) share: where a version's files are (`baseOf`, which the server reads by too), whether its build
  has a studio entry, its webviews' pages, and the app made of its entry and its `app.json`. How the entry's run is each
  side's own.
- **`previewPage.ts`.** `previewPage` fills in the page's placeholders. `previewAt` gives it whole with the site's
  address, the rest left for the studio.
- **`appList.ts`.** `appsGiven` gives the list tidied, or why not. `editedApp` is the one it's edited with. `trimmed` is
  an address without its last slash. `withEditedAt`, `withApp` and `withoutApp` give the list changed.
- **`buildsClient.ts`** is for the module's studio part and for a build in Node.
- **`paths.ts`.** `BUILDS_PATHS` is each route's path with its parts named, and `buildsPaths` fills them in, for the
  server part and the client.
- **`routeList.ts`** is for the studio's API page and `access.canCall`. A test holds it to the server's routes.
- **`element/`.** `defineInstallElement` gives core's elements with an app's kit, reading libraries where its install's
  studio publishes them. `indexAt` is where that is.
- **`node/`** is for a build with no studio open. `kitFromApp` loads an installed app in Node, its studio entry kept by
  version in the temp folder.
- **`deploy/`.** `checkInstall` reads an install from its folder or its address (`installReader`) and asks the studio
  about it. `nameStudio` writes its studio into `app.json`.
- **`types/`** holds an install's types (`AppJson`, `App`, `PreviewFor`, `Read`), a library's apps, each part's, a
  deploy's check and the plugin's options.
- **`vite/`** holds the plugin's options, the studio entry's build, the dev install, serving it, and `app.json`.
