<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/releases.svg" width="176" height="176" alt="Curlytail Releases">

# @curlytail/releases

</div>

Publishing a library, a module of the studio. Each publish is a release that never changes, checked first against the
build the library's app has installed, and recording what it carries, each part hashed, so a list can say what changed
since the one before. A channel (Live, Preview) points at one, and apps read what's on it: going back is pointing the
channel at an earlier release.

## Using it

A studio has it when it's in both its lists of modules, the pages' and the server's: leave it out of both and what
needs it is gone, and drafting works as ever.

```ts
// The pages' (apps/studio/src/modules.ts)
import releases from '@curlytail/releases/studio'
export const studioModules = [releases]

// The API's (apps/api/src/modules.ts)
import releases from '@curlytail/releases/server'
export const serverModules = [releases]
```

## Entries

| Entry        | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./server`   | Its server part, `releasesServer()` (the default export made with it): a library's releases, channels and deploys at `/api/releases/<library>`, and its summary, where each channel points                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `./client`   | `releasesClient(client, { kit, build, extensions })`, over the studio's client: publishing (the publication made with `kit()`, saying the `build` the page opened with and naming the kept copies `extensions(library)` answers, the library's own blocks), the releases, channels and deploys, pointing a channel at a release, restoring one, a widget's versions and rollback, what's on a channel as an app gets it (`onChannel`), where apps load it (`channelUrl`), and what the builds installed at a library's apps can draw (`builds`)                                                                                                                                     |
| `./channels` | What an app's page draws what's published with: `createChannelLoader(kit, { library, channel, webview, base })`, a library's channel from the studio at `base`; `useInstalledLibrary(kit, { install, library, fallback })`, the library from the studio the install beside the page names, drift said as `curlytail:drift`; `useWebview(kit, { webview, library, parts, context })` with `<WebviewPart>` and `<WebviewLayout>`, a webview's page, on a channel or, framed by the studio, the drafts as they're edited; `webviewPageAt(webview, { install, library })`, where the app opens one; `listenForPicking(library)`, a page the studio frames picking what a click lands on |
| `./studio`   | Its studio part (`defineModule`): Publish in the editor and the layout editor, saying what changed since what's live, History and Discard changes; what's live on a library's overview and its card; the Releases page, its releases, deploys and the drafts' history; `releases`, a service                                                                                                                                                                                                                                                                                                                                                                                        |

## A release

`POST /api/releases/<library>`, a publisher's to send (an editor is refused 403 in a sentence), publishes
`{ publication, layouts, note, build }`: the publication `createPublication`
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
  lacks, say (`The app in build 5.20.0 (a1b2c3d) can't draw Pull quote: …`, 409), the blocks the library's extensions
  add (`blocksOf`) counted with its own, as a release brings them to any build. The build's version and label are
  recorded. Without the module, publishing works and records no build.

Publishing takes its turn in the store's queue (`oneAtATime`), so two at once never take one number.

## Webviews

A release has the library's webviews too, where the studio has the webviews module: `webviews`, by id, each
`{ publication, layouts }` made with its own kit in its library's look under its own (as its drafts draw), with the library's icons and extensions. Each is
written under the release's folder (`versions/<n>/webviews/<id>/`) before the library's index, and checked against what
the installed build's page of it can draw (`webviews/<id>/kit.json`), refused in a sentence naming it (`The player
webview in build 5.20.0 (a1b2c3d) can't draw …`). Pointed at a channel, each gets an index of its own,
`index.<webview>.json` (`index.<webview>.preview.json` for Preview), which a webview's page reads (`useWebview`); one
the release hasn't got is taken off the channel. In the studio, Publish asks the `webviews` service what each sends
(`releaseParts`), and says why nothing went when a webview's page would miss a part.

Framed by the studio at `?channel=drafts`, a webview's page draws the drafts as they're edited, before anything is
published: it says it's ready (`curlytail:drafts-ready`), and the studio posts it the drafts, then again at each edit
(`postDrafts`, from `@curlytail/sdk/api`). Only the page's parent is heard, and only for the webview's library
(`<library>.<webview>`); the drafts come as a published index would have them, naming the library's kept extensions by
address as a release names them, so their blocks are added to the page's kit and each widget is checked and brought up
as a release's is, and only the one edited is drawn again. A dev link isn't among them: no release names one. A page no studio frames has no drafts to draw.

## Channels

A channel's index is what an app loads: `published/<library>/index.json` for Live, `index.preview.json` for Preview.
`POST /api/releases/<library>/channels/<channel>` with `{ release }`, a publisher's too, points it at a release: the release's index, its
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

## Before a build is installed

`POST /api/releases/installs/check`, which a viewer may send as it changes nothing, asks, before a deploy, whether a build still draws what's live and in preview
(`checkInstall` in `@curlytail/builds/deploy` sends it): `{ address, version, label, kit }`, the install's address and
its `app.json`'s version and label, and its kit (`studio/kit.json`), or `{ app, … }`, its app's id in place of the
address, for every library running that app wherever it's installed (one build deployed to many sites). With the
`builds` module, which says which libraries those are, of those the person asking may see (every one for an admin, or
where roles are off), it checks each one's Live and Preview releases against the kit
and answers `{ checked, problems, unread }`: each `{ library, channel, release }`, a problem with its sentence naming
the library, the release and the first thing it couldn't draw; `unread`, the libraries whose apps couldn't be read to
tell. Without the module it's a 404, and what it needs unsent a 400, each in a sentence.

`GET /api/releases/<library>/builds` answers `{ builds }`, what the build installed at each of the library's apps can
draw: each `{ name, manifest }`, the app's name with its build's version, and its kit with the blocks the library's
extensions add. An app whose install can't be read, or lists no kit, is left out (its Settings say why), and there are
none without the `builds` module. A library's overview checks its drafts against them as they change, with core's
`buildIssues`, and says what a build out there can't draw, or draws a little differently.

## Going back

- `POST /api/releases/<library>/<n>/restore` makes release `n` the drafts again: its widgets, its look, its layouts and
  its icon set, saved as any edit is, with a revision each, and, with the extensions module there, the extensions it
  named, its very copies (`keep`); it answers `{ widgets, revisions }`. What apps load doesn't change.
- `GET /api/releases/<library>/widgets/<widget>/versions` lists a widget's versions newest first, each content it was
  published with numbered in order, with the release it was first in and `live` on the one Live has;
  `…/versions/<n>` answers one with its `definition`; `POST …/rollback` with `{ version }` puts it back in its place
  among the drafts (at the end, for one deleted since), answering `{ widgets, revisions }`.

Pointing a channel and publishing take their turn in the store's queue; putting back saves through the store's own
saves, which take theirs.

## An app's page

`./channels` is what a page reads what's published with, each through core's library loader, so a page opened again
draws from the last visit's index at once:

- **`createChannelLoader(kit, { library, channel, webview, base })`**: the library's channel (`live`, or `preview`),
  or one of its webviews' (`index.<webview>.json`), from the studio at `base`.
- **`useInstalledLibrary(kit, { install, library, fallback })`**: the library a page draws with, from the studio the
  install beside the page names, `studio` in its `app.json` (read from `install`, `curlytail/`, unless something
  already read it, kept as `window.curlytailApp`), not from the app's own config, so the studio an app reads from is
  the one its install was made for. The library is `library()`'s answer, else `fallback`; a page the app's own tools
  are on (`?preview`) may try another (`?library=`) or Preview (`?channel=preview`), and only a development build
  another studio (`?published=`). It answers `kit`, `definitions`, `layouts`, `load`, `loadFor`, `loadLayouts`,
  `ready` and `failed`. When what's live was made for another build than the one installed, it draws all the same and
  says so: in the console, and as `curlytail:drift` on the window (`{ made, installed, library }`, `null` once it's
  gone), for a page that shows it.
- **`useWebview(kit, { webview, library, parts, context, base, install })`**: a webview's page, its `parts` by name
  (a widget's id, or `{ layout: id }`), from the library the address asks for (`?library=`) on the channel it asks for,
  from the studio its install names; `<WebviewPart name data>` and `<WebviewLayout name items>` draw one inside it.
- **`webviewPageAt(webview, { install, library, params, preview, app })`**: where the app opens one of its webviews'
  pages, the page its install's `app.json` lists (`app`, the one the page read, `window.curlytailApp`) from the
  install's address, asking for `library`, `params` and, with `preview`, Preview; nothing when the install lists none.
- **`listenForPicking(library)`**: framed by the studio, the page is told the pointer's mode (`curlytail:pointer`),
  and asks for it once it listens (`curlytail:pointer-ready`), which may be after its frame loaded; on `select`, a
  click doesn't act, and what it landed on, its widget and node, is posted to the studio (`curlytail:pick`). Only the
  page framing it is heard, and only for its library. `useWebview` listens.

## In the studio

- **Publish**, in the editor's toolbar and the layout editor's (`layout-trailing`): what's changed since what's live,
  widget by widget (changed, new, removed) and the theme, icons and layouts for every widget, and a note. Publishing
  checks every widget with the library's kit first (one with an error is named, and nothing goes), then makes the
  next release of the drafts, their look, icons and layouts (as its Layouts page shows them: the template's, until it
  saves its own), and puts it on **Preview**, to try before readers get it;
  **Make it live** on its toast points Live at it. A publish the server refuses says its sentence (a build that can't
  draw a block, a dev link).
- **The editor**: widgets changed since what's live are marked in the widget menu; there **History…** (and History in
  the toolbar) is a widget's published versions (pegboard's `VersionHistory`), each against its draft (`LineDiff`),
  the live one marked, and **Put it back** makes one the draft again; **Discard changes** puts the open widget back to
  how it's live, an edit like any other, so undo brings it back. The tour says where Publish is.
- **The overview**: what's live as pills (`library-pills`: the release live, how many widgets aren't live as
  drafted, and the layouts, theme, icons or app version changed), and the drafts on their way to readers
  (`library-overview`): the drafts, Preview and Live, each with the one thing to do next (Open and Publish; See it,
  Copy URL and Make it live; See it, Copy URL and Releases), each a tinted card (pegboard's `StatusCard`); on each
  widget's card (`draft-card`), whether it's live as drafted and its published versions, one put back into the drafts.
  A library's card on home says what's on each channel (`library-card`), from the library's summary.
- **Releases**, a library's tab (`/libraries/<library>/releases`, not a webview's): its releases newest first
  (pegboard's `DataTable`), each with its channel, note, what it changed, the app version it was made for (marked
  when another's installed now, as making it live checks it again) and when; a row opens its details beside the
  list, and its menu makes it live (an earlier one is a rollback), puts it on Preview, or restores it to the drafts,
  with Undo. **Deploys** lists every time a channel was pointed at a release, by channel if you like, an earlier one
  rolled back to; **History** is the drafts as they were saved, what restoring one would change said before it's
  restored, with Undo.
- **A webview's library** has none of this, Publish, what's live or the Releases page: it's published with its
  library, from there.
- **A release's extensions**: with the extensions module there, a release names the library's kept copies
  (`extensions/<id>/`, its `keptPaths`), so an app loads the very code it went out with.
- **`releases`**, the service: `clientFor(library)`, `draftedLayouts(library)` (what it saved, else the template's), `published` (the open library's releases, channels and deploys)
  and `refreshPublished`, `useChannel(library, channel)` (what's on a channel of it, the same for every page) and
  `useLive(library)`, Live's, `webviewParts(library)` (what each of its webviews sends), `deploy`, `restore`,
  `discardable(draft, live)` and `liveLayouts(library)` (the layouts module's Discard changes uses them),
  `channelsOf(library)` (which the phone offers) and `channelUrl`.
