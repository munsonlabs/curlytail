<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/extensions.svg" width="176" height="176" alt="Curlytail Extensions">

# @curlytail/extensions

</div>

A library's kit extensions, a module of the studio: blocks of its own, added with no new app build.

In the docs: [Extensions](https://curlytail-docs.pages.dev/studio-package/the-studio/extensions), and making one in
[Kit extensions](https://curlytail-docs.pages.dev/guide/guides/kit-extensions).

| Entry      | What it is                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `./server` | Its server part, `extensionsServer({ fetch, onThisMachine })`: a library's extensions, their files, and a service |
| `./studio` | Its studio part (`defineModule`): a library's Extensions page, and `extensions`, a service                        |
| `./client` | `extensionsClient(client)`, over the studio's client: every route, and the folders a release names                |

Loading an extension into a kit is core's (`withExtensions` in `@curlytail/core/editing`), as an app does it too.
Finding and loading one is `@curlytail/core/extensions`', and zipping and checking one `@curlytail/sdk/extensions`'.

## Its routes

| Route                                        | What it does                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------ |
| `GET /api/extensions/<library>`              | The list, `{ extensions }`                                                           |
| `POST /api/extensions/<library>`             | Keeps a copy from `{ name, files, manifest, from }`, or a dev link from `{ url }`    |
| `PUT /api/extensions/<library>/<id>/blocks`  | Keeps what a copy's blocks are, by type, as a page found them, for the release check |
| `DELETE /api/extensions/<library>/<id>`      | Takes one off the list                                                               |
| `POST /api/extensions/<library>/fetch`       | A zip's bytes from `{ url }`, for the page to unzip                                  |
| `GET /published/<library>/extensions/<id>/…` | A kept copy's files, to any app, kept for good                                       |

## Changing it

- **A release brings the very code it went out with.** A copy is kept under a name for what's in it,
  `extensions/<name>.<fingerprint>/`, with an `extension.json`, so the same build is the same copy. One taken off or
  replaced stays while a release names it, and goes once none does.
- **The server checks again.** A zip is unzipped in the page and sent as its files, but anything can send them, so
  the server checks them with the sdk's `bundleProblem`. At most `MOST_EXTENSIONS` are kept a library.
- **Fetching is guarded.** `/fetch` takes https, or http on this machine while one's being made. It never fetches a
  private host as written or through a redirect (`@curlytail/sdk/addresses`), unless the module is made with
  `onThisMachine`, never by the address a request names. It takes at most `MAX_EXTENSION_BYTES`, within 15 seconds.
- **An extension is trusted code.** Its scripts run in the studio's pages, signed in as whoever has one open, so an
  editor can run code in other editors' sessions. Its scripts and styles are served as they are, with `nosniff`, and
  any other file with `SANDBOXED_HEADERS` (`@curlytail/sdk/server`), so opened alone it runs nothing.
- **A dev link stops a release.** Nothing is copied and readers couldn't load it, so the releases module asks
  `devLink` and won't publish while there's one.
- **The `extensions` service** is how other modules reach it: `devLink`, `keptPaths`, `blocksOf` and `restoreList` (a release's
  copies made the list again on restore, answering the names it took off) on the server; `forLibrary(library, kit)` and `keptPaths(library)` in the studio.
- `forLibrary` is what the host's `kitFor` asks, once a kit. `extensionsRead` settles whatever happens, so a library
  opens with the kit's own blocks when its extensions can't load. Left out, `kitFor` answers the kit as it is.
- A dev link's module is read every couple of seconds while the page is in view, and loaded under a new address once
  its dev server has another build. Only the open library's extensions' stylesheets are on the page.
- `addedBy` is the server auth's `person`: an email by default, and `this machine` in development.
- An Ask box is on the page only when a module puts an `extensions-ask` part there (the AI's), given `library`,
  `extensions`, `kit` and `add`.
