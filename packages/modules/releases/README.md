# @curlytail/releases

Publishing a library, a module of the studio. Each publish is a release that never changes, checked first against the
build the library's app has installed, and recording what it carries, each part hashed, so a list can say what changed
since the one before. A channel (Live, Preview) points at one, and apps read what's on it: going back is pointing the
channel at an earlier release.

## Using it

A studio has it when it's in its server's modules:

```ts
// The server's (apps/studio/functions/[[path]].ts)
import releases from '@curlytail/releases/server'
export const serverModules = [releases]
```

## Entries

| Entry      | What it is                                                                                                                                                                                                                                                                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./server` | Its server part, `releasesServer()` (the default export made with it): a library's releases, channels and deploys at `/api/releases/<library>`, and its summary, where each channel points                                                                                                                                                                                   |
| `./client` | `releasesClient(client, { kit, build })`, over the studio's client: publishing (the publication made with `kit()`, saying the `build` the page opened with), the releases, channels and deploys, pointing a channel at a release, restoring one, a widget's versions and rollback, what's on a channel as an app gets it (`onChannel`) and where apps load it (`channelUrl`) |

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

## Channels

A channel's index is what an app loads: `published/<library>/index.json` for Live, `index.preview.json` for Preview.
`POST /api/releases/<library>/channels/<channel>` with `{ release }` points it at a release: the release's index, its
paths from the library's folder (`versions/<n>/…`), saying which release (`release`), when (`deployedAt`) and the build
it was made for, and, while its widgets come to no more than `MOST_INLINE` (200,000 characters of JSON), each widget's
`definition` in it, so an app draws its first screen after one request; a larger library's stay files of their own,
loaded as they're drawn. Pointing a channel back at an earlier release is a rollback: nothing else is written. Every
deploy is recorded newest first in the module's `deployments.json`, and the answer is `{ channels, note }`.

It's checked again as it goes, with the `builds` module there, since the app installed may have changed since it was
published: Live with every app the library names, as each shows readers what's live, Preview with the one it's edited
with. A release on the build it was made for goes as it is; on another that still draws it, it goes with a `note`
saying so; on one that can't, it's refused, saying what it can't draw and to install the build it was made for there,
or publish again (409).

`GET /api/releases/<library>` answers `{ releases, channels, deployments }`: `channels` each `{ release, deployedAt,
build, buildLabel }` where there's a release on it. The library's summary (`summary`) is `{ channels }`, for its card
on home.

## Going back

- `POST /api/releases/<library>/<n>/restore` makes release `n` the drafts again: its widgets, its look, its layouts and
  its icon set, saved as any edit is, with a revision each, and answers `{ widgets, revisions }`. What apps load
  doesn't change.
- `GET /api/releases/<library>/widgets/<widget>/versions` lists a widget's versions newest first, each content it was
  published with numbered in order, with the release it was first in and `live` on the one Live has;
  `…/versions/<n>` answers one with its `definition`; `POST …/rollback` with `{ version }` puts it back in its place
  among the drafts (at the end, for one deleted since), answering `{ widgets, revisions }`.

Pointing a channel and publishing take their turn in the store's queue; putting back saves through the store's own
saves, which take theirs.
