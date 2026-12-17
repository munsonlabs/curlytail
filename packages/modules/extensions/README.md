# @curlytail/extensions

A library's kit extensions, a module of the studio: blocks of its own (a client's chart, say), added with no new app
build. Each is a zip of a build, kept with the library and published beside it, so a release brings the very code it
went out with; or a dev link while it's being made, which stops a release. Leave it out and libraries draw with the
kit's own blocks.

## Using it

A studio has it when it's in its server's list of modules:

```ts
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
| `./client` | `extensionsClient(client)`, over the studio's client: the list, `addExtension` (a zip unzipped in the page, a zip's address the server fetches, or a dev link), `saveExtensionBlocks`, `removeExtension`, and `keptPaths`, the folders a release names |

## Kept copies

`POST /api/extensions/<library>` with `{ name, files, manifest, from }`, a build's files unzipped in the page (base64
by path, only what a page loads) and its manifest (its module and stylesheets), checks them again with core's
`bundleProblem`, as anything can send them, and keeps them under a name for what's in them: `extensions/<name>.<fingerprint>/`
beside what the library publishes, with an `extension.json` saying its module, stylesheets, name, files and size. The
same build is the same copy; one called the same takes the other's place on the list. It answers the list,
`{ extensions }`, each `{ name, id, entry, styles, files, size, from, addedAt, addedBy, blocks }` (`addedBy` where the
studio's behind Cloudflare Access, which says who's signed in). At most `MOST_EXTENSIONS` a library.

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
