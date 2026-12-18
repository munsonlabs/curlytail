# builds/src

Each file at the top is an entry or what one exports: `index.ts` reads an install, `app.ts` is `defineApp` (importing
nothing, as a studio entry carries it), `server.ts` and `studio.ts` are the server's part and the studio's, and `vite/`
is the `./vite` entry, everything Node.

| File or folder    | What it holds                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appJson.ts`      | `readAppJson`: `app.json` as this Curlytail reads it (format 0's webview ids made pages), or why not; `APP_JSON_FORMAT`                                                                                       |
| `previewPage.ts`  | `previewPage`: the page a phone preview opens for a library, its placeholders filled                                                                                                                          |
| `appList.ts`      | A library's apps as a list: `appsGiven`, tidied or why not; `editedApp`, the one it's edited with; `trimmed`, an address without its last slash; `withEditedAt`, `withApp` and `withoutApp`, the list changed |
| `buildsClient.ts` | `buildsClient(client)`: the module's routes over the studio's client, for its studio part and a build in Node                                                                                                 |
| `paths.ts`        | Where the module answers, `/api/builds/`, for its server part and its client                                                                                                                                  |
| `server.ts`       | `buildsServer({ suggested, fetch })`: its routes and the `builds` service                                                                                                                                     |
| `studio.ts`       | `buildsStudio({ followInstalls })`: its parts and the `app` service; `builtInApp`                                                                                                                             |
| `studio/`         | The studio part's parts: an app loaded from its address, the `app` service, Settings → Apps, the overview's pills and `app-missing`                                                                           |
| `server/`         | The server part's parts: each library's apps read and named, the routes, an address read                                                                                                                      |
| `app.ts`          | `defineApp`: an app's studio entry checked, a sentence for its first wrong key                                                                                                                                |
| `element/`        | The `./element` entry: `defineInstallElement`, core's elements with an app's kit reading libraries where its install's studio publishes them, and `indexAt`, where that is                                    |
| `node/`           | The `./node` entry: `kitFromApp`, an installed app loaded in Node, its studio entry kept by version in the temp folder; with `buildsClient`, `editedApp` and `withEditedAt`, for a build with no studio open  |
| `deploy/`         | The `./deploy` entry, in Node: `checkInstall`, an install read from its folder or its address (`installReader`) and the studio asked about it; `nameStudio`, its studio written into `app.json`               |
| `localStudio.ts`  | `isLocalStudio(address)`: a studio on this machine, one readers elsewhere can't reach                                                                                                                         |
| `types/`          | The shared types: an install's (`AppJson`, `App`, `PreviewFor`, `Read`), a library's apps, each part's, a deploy's check and the plugin's options                                                             |
| `vite/`           | `curlytail`, the Vite plugin, and its parts: options, the studio entry's build, the dev install, serving it, and `app.json`                                                                                   |
