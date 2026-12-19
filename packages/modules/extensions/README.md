<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/extensions.svg" width="176" height="176" alt="Curlytail Extensions">

# @curlytail/extensions

</div>

A library's kit extensions, a module of the studio: blocks of its own (a client's chart, say), added with no new app
build. Each is a zip of a build, kept with the library and published beside it, so a release brings the very code it
went out with; or a dev link while it's being made, which stops a release. Leave it out and libraries draw with the
kit's own blocks.

## Using it

A studio has it when it's in both its lists of modules, the pages' and the server's:

```ts
// The pages' (apps/studio/src/modules.ts)
import extensions from '@curlytail/extensions/studio'
export const studioModules = [extensions]

// The server's (apps/studio/functions/[[path]].ts)
import extensions from '@curlytail/extensions/server'
export const serverModules = [extensions]
```

Loading an extension into a kit is core's (`withExtensions` in `@curlytail/core/editing`), as an app does it too, and
finding, checking and zipping one is `@curlytail/core/extensions`'.

## Entries

| Entry      | What it is                                                                                                                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `./server` | Its server part, `extensionsServer({ fetch })` (the default export made without): a library's extensions at `/api/extensions/<library>`, each kept copy's files under `/published/<library>/extensions/<id>/`, and `extensions`, a service             |
| `./studio` | Its studio part (`defineModule`): a library's Extensions page, in its menu, and `extensions`, a service: a library's blocks added to a kit (`forLibrary`), and the folders a release names (`keptPaths`)                                               |
| `./client` | `extensionsClient(client)`, over the studio's client: the list, `addExtension` (a zip unzipped in the page, a zip's address the server fetches, or a dev link), `saveExtensionBlocks`, `removeExtension`, and `keptPaths`, the folders a release names |

## Kept copies

`POST /api/extensions/<library>` with `{ name, files, manifest, from }`, a build's files unzipped in the page (base64
by path, only what a page loads) and its manifest (its module and stylesheets), checks them again with core's
`bundleProblem`, as anything can send them, and keeps them under a name for what's in them: `extensions/<name>.<fingerprint>/`
beside what the library publishes, with an `extension.json` saying its module, stylesheets, name, files and size. The
same build is the same copy; one called the same takes the other's place on the list. It answers the list,
`{ extensions }`, each `{ name, id, entry, styles, files, size, from, addedAt, addedBy, blocks }` (`addedBy`, the person
the server's auth let the request in as, its `person`: an email by default, `this machine` in development). At most `MOST_EXTENSIONS` a library.

A copy's files are served at `/published/<library>/extensions/<id>/<path>`, to any app, kept for good, as they never
change. A copy taken off the list (`DELETE /api/extensions/<library>/<id>`) or replaced stays while a release names it,
and goes once none does. `PUT …/<id>/blocks` with `{ blocks }` keeps what its blocks are, by type, as a studio's page
found them loading it: a release is checked with them, as it brings them to any build.

`POST /api/extensions/<library>/fetch` with `{ url }` answers a zip's bytes from its address, for the page to unzip, as
a page can seldom read another site's files: only from an extension's address (https, or http on this machine while
one's made), never a private host as it's written (`127.0.0.1`, `2130706433`, `10.…`, `localhost`, a cloud's metadata,
each redirect too, `@munsonlabs/sitereader/hosts`), unless the studio is itself on this machine; at most
`MAX_EXTENSION_BYTES`, within 15 seconds.

## Dev links

`POST /api/extensions/<library>` with `{ url }`, a dev server's module (`http://localhost:5211/src/index.ts`), keeps a
dev link, `{ name, id: dev-<name>, dev }`, nothing copied: the studio's page loads it as it is, rebuilt as it's made.
Readers couldn't load it, so a library with one isn't published (the releases module asks `devLink`).

## The service

`extensions`, for another module's route, each function given that route's context: `devLink(context, library)`, the
library's dev link if it has one; `blocksOf(context, library)`, the blocks its kept copies add, by type, as pages found
them; and `keep(context, library, ids)`, a release's kept copies made the list again as it's put back (the releases
module's restore), each as its `extension.json` says.

## In the studio

- **The Extensions page** (`/libraries/<library>/extensions`, in a library's menu, not a webview's): a card for each
  extension, each block it adds drawn on its own in the library's look as it defaults, its name, what's in it
  (files, stylesheets, size) and where it came from, whether it loaded or why not, a reload (a dev link loaded again
  as its server has it now, a fetched zip fetched again) and Take it off (clicked twice; releases out there keep it).
  The last card adds one: a zip chosen or dropped, unzipped in the page so the server only checks and keeps its
  files, or an address, a zip's (the server fetches it) or a dev server's module (a dev link). Below, what readers
  download for them together, said as heavy past 1 MB. **Download an example** saves a zip to start from: one web
  component in one file, with a README on how it's made. An Ask box is there only when a module puts an
  `extensions-ask` part on it (the AI's), given `library`, `extensions`, `kit` and `add`.
- **`forLibrary(library, kit)`**, what the host's `kitFor` asks: the library's kept copies, loaded from where it
  publishes them (`withExtensions`), then its dev links as they are (`withModules`), added to `kit` (its app's, or a
  webview's: a webview's library has its library's), once a kit; `extensionsRead` settles once they're in, whatever
  happens, so a library opens with the kit's own blocks when they can't be. A copy's blocks are told to the server the
  first time they load, for the release check. The list is read again as the page comes back into view, and a dev
  link's module every couple of seconds while it's in view, loaded again under a new address once its dev server
  has another build of it. Only the open library's extensions' stylesheets are on the page (`showExtensionStyles`).
- **`keptPaths(library)`**: the folders a release names, which the releases module puts in each release.

Leave the module out and `kitFor` answers the kit as it is: libraries draw with the kit's own blocks.
