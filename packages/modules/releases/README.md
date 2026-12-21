<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/releases.svg" width="176" height="176" alt="Curlytail Releases">

# @curlytail/releases

</div>

Publishing a library, a module of the studio. Each publish is a release that never changes. It's checked first against
the build the library's app has installed, and it records what it carries, each part hashed, so a list can say what
changed since the one before. A channel (Live, Preview) points at one release, and apps read what's on it. Going back
is pointing the channel at an earlier release.

## Using it

A studio has it when it's in both its lists of modules, the pages' and the server's. Leave it out of both and what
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

| Entry        | What it is                                                                           |
| ------------ | ------------------------------------------------------------------------------------ |
| `./server`   | Its server part, the default export, at `/api/releases/<library>`                    |
| `./client`   | `releasesClient(client, { kit, build, extensions })`, every route over the client    |
| `./channels` | What an app's page draws what's published with                                       |
| `./studio`   | Its studio part (`defineModule`): Publish, what's live, the Releases page, a service |

**`./server`.** Its default export serves a library's releases, channels
and deploys, and gives the library's summary: where each channel points.

**`./client`** is over the studio's client. It covers:

- publishing: the publication made with `kit()`, saying the `build` the page opened with, and naming the kept copies
  `extensions(library)` answers (the library's own blocks);
- the releases, channels and deploys, pointing a channel at a release, and restoring one;
- a widget's versions and rollback;
- what's on a channel as an app gets it (`onChannel`), and where apps load it (`channelUrl`);
- what the builds installed at a library's apps can draw (`builds`).

**`./channels`** has `createChannelLoader`, `useInstalledLibrary`, `useWebview` with `<WebviewPart>` and
`<WebviewLayout>`, `webviewPageAt` and `listenForPicking`. Each is described under [An app's page](#an-apps-page).

**`./studio`** puts Publish in the editor and the layout editor, saying what changed since what's live, with History
and Discard changes. It shows what's live on a library's overview and its card, and adds the Releases page (its
releases, deploys and the drafts' history) and `releases`, a service. See [In the studio](#in-the-studio).

## A release

`POST /api/releases/<library>` publishes `{ publication, layouts, note, build }`. It's a publisher's to send: an editor
is refused 403, in a sentence. What it sends:

- `publication`, which `createPublication` makes of the drafts with the library's kit: its index and a file per widget;
- `layouts`, the library's layouts;
- `note`, a note;
- `build`, the build of its app the page was opened with.

It answers `201 { release }`. Its files go to `published/<library>/versions/<n>/`, where `n` is the next number past
every release recorded and every folder there. They're never written again. They're written in this order:

1. the widgets' files;
2. the layouts, as `layouts.<hash>.json`, each saying the features it uses (`requires`);
3. the index, naming the layouts file (`layouts`, which a library loader reads with `loadLayouts()`) and the build.

So a folder with an index is a whole release. Nothing loads it until a channel points at it.

Its record is kept in the module's own folder of the library (`releases/<n>.json`):
`{ number, publishedAt, note, build, buildLabel, widgets: [{ id, hash }], layouts, extensions, look }`. Each widget's
hash is its file's. `look` holds a hash each of its theme (its tokens in one order), icons, layouts and extensions, so
two releases with the same hash for one went out with the same of it.

`GET /api/releases/<library>` lists them newest first. Each widget has its version, numbered by its contents in the
order they were first published. Past the first release, each has its `changes` since the one before: widgets `added`,
`changed` and `removed`, and the `parts` besides them that changed (`layouts`, `theme`, `icons`, `extensions`).

Refused, each in a sentence:

- what isn't a publication, or has a file that isn't its index or `widgets/<id>.<hash>.json` (no path climbs out of
  its release's folder), or a widget its index names but it hasn't got (400);
- a library's extension that's still a dev link (the `extensions` service's `devLink`), as readers can't load it (409);
- with the `builds` module there:
  - a library naming no app (409);
  - a page opened with another build than the one installed now, which it says to reload for (409);
  - the first thing the installed build couldn't draw, such as a block it lacks
    (`The app in build 5.20.0 (a1b2c3d) can't draw Pull quote: …`, 409). The blocks the library's extensions add
    (`blocksOf`) count with its own, as a release brings them to any build.

With the `builds` module, the build's version and label are recorded. Without it, publishing works and records no
build.

Publishing takes its turn in the store's queue (`oneAtATime`), so two at once never take one number.

## Webviews

Where the studio has the webviews module, a release has the library's webviews too: `webviews`, by id, each
`{ publication, layouts }`. Each is made with its own kit, in its library's look under its own (as its drafts draw),
with the library's icons and extensions.

- Each is written under the release's folder (`versions/<n>/webviews/<id>/`) before the library's index.
- Each is checked against what the installed build's page of it can draw (`webviews/<id>/kit.json`). A refusal is a
  sentence naming it (`The player webview in build 5.20.0 (a1b2c3d) can't draw …`).
- Pointed at a channel, each gets an index of its own, `index.<webview>.json` (`index.<webview>.preview.json` for
  Preview), which a webview's page reads (`useWebview`). A webview the release hasn't got is taken off the channel.
- In the studio, Publish asks the `webviews` service what each sends (`releaseParts`). It says why nothing went when a
  webview's page would miss a part.

**The drafts, before anything is published.** Framed by the studio at `?channel=drafts`, a webview's page draws the
drafts as they're edited. It says it's ready (`curlytail:drafts-ready`), and the studio posts it the drafts, then again
at each edit (`postDrafts`, from `@curlytail/sdk/api`).

- Only the page's parent is heard, and only for the webview's library (`<library>.<webview>`).
- The drafts come as a published index would have them. They name the library's kept extensions by address, as a
  release names them, so their blocks are added to the page's kit.
- Each widget is checked and brought up as a release's is, and only the one edited is drawn again.
- A dev link isn't among them, as no release names one.
- A page no studio frames has no drafts to draw.

## Channels

A channel's index is what an app loads: `published/<library>/index.json` for Live, `index.preview.json` for Preview.

`POST /api/releases/<library>/channels/<channel>` with `{ release }` points it at a release. It's a publisher's to send
too. The channel's index is the release's index, with:

- its paths from the library's folder (`versions/<n>/…`);
- which release (`release`), when (`deployedAt`), and the build it was made for;
- each widget's `definition` in it, while its widgets come to no more than `MOST_INLINE` (200,000 characters of JSON),
  so an app draws its first screen after one request. A larger library's widgets stay files of their own, loaded as
  they're drawn.

Pointing a channel back at an earlier release is a rollback: nothing else is written. Every deploy is recorded newest
first in the module's `deployments.json`, and the answer is `{ channels, note }`.

With the `builds` module there, it's checked again as it goes, since the app installed may have changed since it was
published. Live is checked with every app the library names, as each shows readers what's live. Preview is checked with
the one it's edited with.

- A release on the build it was made for goes as it is.
- On another build that still draws it, it goes with a `note` saying so.
- On one that can't, it's refused (409). The sentence says what it can't draw, and to install the build it was made for
  there, or publish again.

`GET /api/releases/<library>` answers `{ releases, channels, deployments }`. Each of `channels` is
`{ release, deployedAt, build, buildLabel }` where there's a release on it. The library's summary (`summary`) is
`{ channels }`, for its card on home.

## Before a build is installed

`POST /api/releases/installs/check` asks, before a deploy, whether a build still draws what's live and in preview.
`checkInstall` in `@curlytail/builds/deploy` sends it. A viewer may send it, as it changes nothing. It sends
`{ address, version, label, kit }`:

- `address`, the install's address, and `version` and `label` from its `app.json`;
- `kit`, its kit (`studio/kit.json`).

Or it sends `{ app, … }`, its app's id in place of the address, for every library running that app wherever it's
installed (one build deployed to many sites).

The `builds` module says which libraries those are. Of those, it checks the ones the person asking may see (every one
for an admin, or where roles are off): each one's Live and Preview releases, against the kit. It answers
`{ checked, problems, unread }`:

- `problems`, each `{ library, channel, release }` with a sentence naming the library, the release and the first thing
  it couldn't draw;
- `unread`, the libraries whose apps couldn't be read to tell.

Without the module it's a 404. A body missing what it needs is a 400. Each is said in a sentence.

`GET /api/releases/<library>/builds` answers `{ builds }`: what the build installed at each of the library's apps can
draw. Each is `{ name, manifest }`, the app's name with its build's version, and its kit with the blocks the library's
extensions add.

- An app whose install can't be read, or lists no kit, is left out (its Settings say why).
- There are none without the `builds` module.

A library's overview checks its drafts against them as they change, with core's `buildIssues`. It says what a build out
there can't draw, or draws a little differently.

## Going back

- `POST /api/releases/<library>/<n>/restore` makes release `n` the drafts again: its widgets, its look, its layouts and
  its icon set. They're saved as any edit is, with a revision each. With the extensions module there, it also restores
  the extensions it named, its very copies (`keep`). It answers `{ widgets, revisions }`. What apps load doesn't change.
- `GET /api/releases/<library>/widgets/<widget>/versions` lists a widget's versions newest first. Each is a content it
  was published with, numbered in order, with the release it was first in, and `live` on the one Live has.
- `…/versions/<n>` answers one version with its `definition`.
- `POST …/rollback` with `{ version }` puts it back in its place among the drafts (at the end, for one deleted since).
  It answers `{ widgets, revisions }`.
- A release has nothing of the template a widget or layout was copied from (core's `template`): restored or rolled
  back, a copy keeps its draft's, so it's still a copy (core's `keepingTemplate`). Discard changes keeps it too. What's
  changed since what's live leaves it out.

Pointing a channel and publishing take their turn in the store's queue. Putting back saves through the store's own
saves, which take theirs.

## An app's page

`./channels` is what a page reads what's published with. Each part goes through core's library loader, so a page opened
again draws from the last visit's index at once.

| Export                                                                 | What it is                                                       |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `createChannelLoader(kit, { library, channel, webview, base })`        | A library's channel, or one of its webviews', from a studio      |
| `useInstalledLibrary(kit, { install, library, fallback })`             | The library a page draws with, from the studio its install names |
| `useWebview(kit, { webview, library, parts, context, base, install })` | A webview's page and its parts                                   |
| `webviewPageAt(webview, { install, library, params, preview, app })`   | Where the app opens one of its webviews' pages                   |
| `listenForPicking(library)`                                            | A framed page saying what a click lands on                       |

**`createChannelLoader`** loads the library's channel (`live`, or `preview`), or one of its webviews'
(`index.<webview>.json`), from the studio at `base`.

**`useInstalledLibrary`** reads from the studio the install beside the page names: `studio` in its `app.json`. That's
read from `install` (`curlytail/`) unless something already read it, and kept as `window.curlytailApp`. It's not read
from the app's own config, so the studio an app reads from is the one its install was made for.

- The library is `library()`'s answer, else `fallback`.
- A page the app's own tools are on (`?preview`) may try another library (`?library=`) or Preview (`?channel=preview`).
  Only a development build may try another studio (`?published=`).
- It answers `kit`, `definitions`, `layouts`, `load`, `loadFor`, `loadLayouts`, `ready` and `failed`.
- When what's live was made for another build than the one installed, it draws all the same and says so. It says it in
  the console, and as `curlytail:drift` on the window (`{ made, installed, library }`, `null` once it's gone), for a
  page that shows it.

**`useWebview`** gives a webview's page its `parts` by name: a widget's id, or `{ layout: id }`. It reads from the
library the address asks for (`?library=`), on the channel it asks for, from the studio its install names.
`<WebviewPart name data>` and `<WebviewLayout name items>` draw one part inside it.

**`webviewPageAt`** gives the page its install's `app.json` lists, from the install's address. `app` is the `app.json`
the page read (`window.curlytailApp`). It asks for `library`, `params` and, with `preview`, Preview. It gives nothing
when the install lists none.

**`listenForPicking`.** Framed by the studio, the page is told the pointer's mode (`curlytail:pointer`). It asks for it
once it listens (`curlytail:pointer-ready`), which may be after its frame loaded. On `select`, a click doesn't act, and
what it landed on, its widget and node, is posted to the studio (`curlytail:pick`). Only the page framing it is heard,
and only for its library. `useWebview` listens.

## In the studio

- **Publish** is in the editor's toolbar and the layout editor's (`layout-trailing`). It shows what's changed since
  what's live, widget by widget (changed, new, removed), and the theme, icons and layouts for every widget, and takes a
  note.
  - Publishing checks every widget with the library's kit first. One with an error is named, and nothing goes.
  - It then makes the next release of the drafts, their look, icons and layouts (as its Layouts page shows them: the
    template's, until it saves its own). It puts it on **Preview**, to try before readers get it.
  - **Make it live** on its toast points Live at it.
  - A publish the server refuses says its sentence (a build that can't draw a block, a dev link).
- **The editor.** Widgets changed since what's live are marked in the widget menu.
  - **History…** there (and History in the toolbar) is a widget's published versions (pegboard's `VersionHistory`),
    each against its draft (`LineDiff`), the live one marked. **Put it back** makes one the draft again.
  - **Discard changes** puts the open widget back to how it's live. It's an edit like any other, so undo brings it back.
  - The tour says where Publish is.
- **The overview.**
  - What's live shows as pills (`library-pills`): the release live, how many widgets aren't live as drafted, and
    whether the layouts, theme, icons or app version changed.
  - The drafts on their way to readers (`library-overview`) show as the drafts, Preview and Live. Each is a tinted card
    (pegboard's `StatusCard`) with the one thing to do next: Open and Publish; See it, Copy URL and Make it live; See
    it, Copy URL and Releases.
  - Each widget's card (`draft-card`) says whether it's live as drafted, and has its published versions, any one of
    which can be put back into the drafts.
  - A library's card on home says what's on each channel (`library-card`), from the library's summary.
- **Releases** is a library's tab (`/libraries/<library>/releases`), but not a webview's.
  - It lists its releases newest first (pegboard's `DataTable`). Each shows its channel, note, what it changed, the app
    version it was made for and when. The version is marked when another is installed now, as making it live checks it
    again.
  - A row opens its details beside the list. Its menu makes it live (an earlier one is a rollback), puts it on Preview,
    or restores it to the drafts, with Undo.
  - **Deploys** lists every time a channel was pointed at a release, by channel if you like, and marks an earlier one
    rolled back to.
  - **History** is the drafts as they were saved. What restoring one would change is said before it's restored, with
    Undo.
- **A webview's library** has none of this: no Publish, what's live or Releases page. It's published with its library,
  from there.
- **A release's extensions.** With the extensions module there, a release names the library's kept copies
  (`extensions/<id>/`, its `keptPaths`), so an app loads the very code it went out with.

**`releases`, the service:**

| Key                                                | What it is                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| `clientFor(library)`                               | A library's client                                                             |
| `draftedLayouts(library)`                          | The layouts it saved, else the template's                                      |
| `published`, `refreshPublished`                    | The open library's releases, channels and deploys, and reading them again      |
| `useChannel(library, channel)`                     | What's on a channel of it, the same for every page                             |
| `useLive(library)`                                 | What's on Live                                                                 |
| `webviewParts(library)`                            | What each of its webviews sends                                                |
| `deploy`, `restore`                                | Pointing a channel at a release, and restoring one                             |
| `discardable(draft, live)`, `liveLayouts(library)` | What Discard changes puts back; the layouts module's Discard changes uses them |
| `channelsOf(library)`                              | The channels the phone offers                                                  |
| `channelUrl`                                       | Where apps load a channel                                                      |
