# @curlytail/releases

Publishing a library, a module of the studio. Each publish is a release that never changes, checked first against the
build the library's app has installed, and recording what it carries, each part hashed, so a list can say what changed
since the one before.

## Using it

A studio has it when it's in its server's modules:

```ts
// The server's (apps/studio/functions/[[path]].ts)
import releases from '@curlytail/releases/server'
export const serverModules = [releases]
```

## Entries

| Entry      | What it is                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `./server` | Its server part, `releasesServer()` (the default export made with it): a library's releases at `/api/releases/<library>` |

## A release

`POST /api/releases/<library>` publishes `{ publication, layouts, note, build }`: the publication `createPublication`
makes of the drafts with the library's kit (its index and a file per widget), the library's layouts, a note, and the
build of its app the page was opened with. It answers `201 { release }`. Its files go to
`published/<library>/versions/<n>/`, `n` the next number past every release recorded and every folder there, and are
never written again: the widgets' files, then the layouts as `layouts.<hash>.json`, each saying the features it uses
(`requires`), then the index, naming the layouts file (`layouts`, which a library loader reads with `loadLayouts()`)
and the build, so a folder with an index is a whole release. Nothing loads it until a channel points at it.

Its record is kept in the module's own folder of the library (`releases/<n>.json`):
`{ number, publishedAt, note, build, buildLabel, widgets: [{ id, hash }], layouts, extensions, look }`, each widget's
hash its file's, and `look` a hash each of its theme (its tokens in one order), icons, layouts and extensions: two
releases with the same hash for one went out with the same of it. `GET /api/releases/<library>` lists them newest
first, each widget with its version (numbered by its contents, in the order they were first published) and, past the
first, its `changes` since the one before: widgets `added`, `changed` and `removed`, and the `parts` besides them that
changed (`layouts`, `theme`, `icons`, `extensions`).

Refused, each in a sentence:

- what isn't a publication, or has a file that isn't its index or `widgets/<id>.<hash>.json` (no path climbs out of
  its release's folder), or a widget its index names but it hasn't got (400);
- a library's extension that's still a dev link (the `extensions` service's `devLink`), as readers can't load it (409);
- with the `builds` module there: a library naming no app (409); a page opened with another build than the one
  installed now, which it says to reload for (409); and the first thing the installed build couldn't draw, a block it
  lacks, say (`The app in build 5.20.0 (a1b2c3d) can't draw Pull quote: …`, 409). The build's version and label are
  recorded. Without the module, publishing works and records no build.

Publishing takes its turn in the store's queue (`oneAtATime`), so two at once never take one number.
