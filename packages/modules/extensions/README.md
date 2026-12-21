<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/extensions.svg" width="176" height="176" alt="Curlytail Extensions">

# @curlytail/extensions

</div>

A library's kit extensions, a module of the studio: blocks of its own (a client's chart, say), added with no new app
build. Each is a zip of a build, kept with the library and published beside it, so a release brings the very code it
went out with. While one's being made, it can be a dev link instead, which stops a release. Leave the module out and
libraries draw with the kit's own blocks.

## Using it

A studio has it when it's in both its lists of modules, the pages' and the server's:

```ts
// The pages' (apps/studio/src/modules.ts)
import extensions from '@curlytail/extensions/studio'
export const studioModules = [extensions]

// The API's (apps/api/src/modules.ts)
import extensions from '@curlytail/extensions/server'
export const serverModules = [extensions]
```

Loading an extension into a kit is core's (`withExtensions` in `@curlytail/core/editing`), as an app does it too.
Finding, checking and zipping one is `@curlytail/core/extensions`'.

## Entries

| Entry      | What it is                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `./server` | Its server part, `extensionsServer({ fetch })`: a library's extensions, their files, and `extensions`, a service |
| `./studio` | Its studio part (`defineModule`): a library's Extensions page, and `extensions`, a service                       |
| `./client` | `extensionsClient(client)`, over the studio's client: every route, and the folders a release names               |

- **`./server`.** The default export is made with no options, so it fetches with the default `fetch`. It answers a library's extensions at
  `/api/extensions/<library>`, and each kept copy's files under `/published/<library>/extensions/<id>/`.
- **`./studio`.** The page is in a library's menu. Its `extensions` service adds a library's blocks to a kit
  (`forLibrary`), and gives the folders a release names (`keptPaths`).
- **`./client`** has the list, `addExtension`, `saveExtensionBlocks`, `removeExtension` and `keptPaths`.
  `addExtension` adds a zip unzipped in the page, a zip's address the server fetches, or a dev link.

## Kept copies

`POST /api/extensions/<library>` with `{ name, files, manifest, from }` keeps a copy. `files` are a build's files,
unzipped in the page: base64 by path, only what a page loads. `manifest` says its module and stylesheets.

- The server checks them again with core's `bundleProblem`, as anything can send them.
- It keeps them under a name for what's in them, `extensions/<name>.<fingerprint>/`, beside what the library publishes.
  An `extension.json` there says its module, stylesheets, name, files and size.
- The same build is the same copy. One called the same takes the other's place on the list.
- At most `MOST_EXTENSIONS` are kept a library.

It answers the list, `{ extensions }`, each `{ name, id, entry, styles, files, size, from, addedAt, addedBy, blocks }`.
`addedBy` is the person the server's auth let the request in as, its `person`: an email by default, and `this machine`
in development.

A copy's files are served at `/published/<library>/extensions/<id>/<path>`, to any app. They're kept for good, as they
never change. A copy taken off the list (`DELETE /api/extensions/<library>/<id>`) or replaced stays while a release
names it, and goes once none does.

`PUT …/<id>/blocks` with `{ blocks }` keeps what its blocks are, by type, as a studio's page found them when it loaded
it. A release is checked with them, as it brings them to any build.

`POST /api/extensions/<library>/fetch` with `{ url }` answers a zip's bytes from its address, for the page to unzip, as
a page can seldom read another site's files.

- It fetches only from an extension's address: https, or http on this machine while one's being made.
- It never fetches from a private host as it's written (`127.0.0.1`, `2130706433`, `10.…`, `localhost`, a cloud's
  metadata), nor through a redirect to one (`@munsonlabs/sitereader/hosts`). That's unless the studio is itself on this
  machine.
- It takes at most `MAX_EXTENSION_BYTES`, within 15 seconds.

## Dev links

`POST /api/extensions/<library>` with `{ url }`, a dev server's module (`http://localhost:5211/src/index.ts`), keeps a
dev link, `{ name, id: dev-<name>, dev }`. Nothing is copied: the studio's page loads it as it is, rebuilt as it's made.
Readers couldn't load it, so a library with one isn't published (the releases module asks `devLink`).

## The service

`extensions` is for another module's route, and each function is given that route's context.

- `devLink(context, library)` is the library's dev link, if it has one.
- `blocksOf(context, library)` is the blocks its kept copies add, by type, as pages found them.
- `keep(context, library, ids)` makes a release's kept copies the list again as it's put back (the releases module's
  restore), each as its `extension.json` says.

## In the studio

**The Extensions page** is at `/libraries/<library>/extensions`, in a library's menu (not a webview's). It has a card
for each extension:

- each block it adds, drawn on its own in the library's look as it defaults;
- its name, what's in it (files, stylesheets, size) and where it came from;
- whether it loaded, or why not;
- a reload: a dev link is loaded again as its server has it now, and a fetched zip is fetched again;
- Take it off, clicked twice. Releases out there keep it.

The last card adds one. It takes a zip, chosen or dropped, unzipped in the page so the server only checks and keeps its
files. Or it takes an address: a zip's, which the server fetches, or a dev server's module, which makes a dev link.

Below the cards is what readers download for them all together, said as heavy past 1 MB. **Download an example** saves
a zip to start from: one web component in one file, with a README on how it's made. An Ask box is there only when a
module puts an `extensions-ask` part on it (the AI's), given `library`, `extensions`, `kit` and `add`.

**`forLibrary(library, kit)`** is what the host's `kitFor` asks.

- It adds the library's kept copies, loaded from where it publishes them (`withExtensions`), then its dev links as they
  are (`withModules`), to `kit`. That's its app's kit, or a webview's: a webview's library has its library's.
- It's done once a kit. `extensionsRead` settles once they're in, whatever happens, so a library opens with the kit's
  own blocks when they can't be.
- A copy's blocks are told to the server the first time they load, for the release check.
- The list is read again as the page comes back into view. A dev link's module is read every couple of seconds while
  it's in view, and loaded again under a new address once its dev server has another build of it.
- Only the open library's extensions' stylesheets are on the page (`showExtensionStyles`).

**`keptPaths(library)`** is the folders a release names, which the releases module puts in each release.

Leave the module out and `kitFor` answers the kit as it is: libraries draw with the kit's own blocks.
