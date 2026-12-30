<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/releases.svg" width="176" height="176" alt="Curlytail Releases">

# @curlytail/releases

</div>

Publishing a library, a module of the studio: releases that never change, and channels that point at one.

In the docs: [Releases and channels](https://curlytail-docs.pages.dev/studio-package/the-studio/releases), with what
an app's page reads. A studio lists it as `@curlytail/studio/modules/releases`, and an app's page imports `./channels`
as `@curlytail/studio/channels`.

## Entries

| Entry        | What it is                                                                           |
| ------------ | ------------------------------------------------------------------------------------ |
| `./server`   | Its server part, the default export, at `/api/releases/<library>`                    |
| `./client`   | `releasesClient(client, { kit, build, extensions })`, every route over the client    |
| `./channels` | What an app's page draws what's published with; it imports nothing of the studio     |
| `./studio`   | Its studio part (`defineModule`): Publish, what's live, the Releases page, a service |

| Route under `/api/releases/`              | What it does                                                           |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| `POST <library>`                          | Publishes `{ publication, layouts, note, build }` as a release         |
| `GET <library>`                           | `{ releases, channels, deployments }`, newest first                    |
| `POST <library>/channels/<channel>`       | Points a channel at `{ release }`                                      |
| `POST <library>/<n>/restore`              | Makes a release the drafts again                                       |
| `GET <library>/widgets/<widget>/versions` | A widget's versions, one of them, and `…/rollback` to put it back      |
| `GET <library>/builds`                    | What the build installed at each of the library's apps can draw        |
| `POST installs/check`                     | Whether a build about to be installed draws what's live and in preview |

## A release

- Its files go to `published/<library>/versions/<n>/`, `n` past every release recorded and every folder there, and
  are never written again.
- The widgets go first, then the layouts (`layouts.<hash>.json`), then the index. So a folder with an index is a whole
  release, and nothing loads it until a channel points at it.
- Its record (`releases/<n>.json` in the module's folder) hashes each widget and its `look` (theme, icons, layouts,
  extensions), so a list says what changed since the release before.
- Publishing and pointing a channel take their turn in the store's queue (`oneAtATime`), so two never take one number.
- Refused, each in a sentence:
  - a file outside the release's folder, or layouts that aren't each a layout's shape;
  - an extension that's still a dev link, or one the index names that isn't a kept copy of the library's;
  - with the `builds` module, a library naming no app, a page opened on an older build, or a block the installed build
    lacks. The blocks a library's extensions add count, as a release brings them to any build.
- Without the `builds` module, publishing works and records no build.

## Webviews

- A release carries each webview, `versions/<n>/webviews/<id>/`, written before the library's index and checked against
  that webview's `kit.json`.
- On a channel each gets its own index (`index.<webview>.json`). A webview the release hasn't got is taken off it.
- A webview's drafts count as the library's do: changed since a channel, the Drafts card names the webviews and Publish
  is on (`usePublishState` reads them through the webviews service, and `onChannel` each webview's index).
- On `?channel=drafts`, a webview's page draws the drafts the studio framing it posts (`postDrafts`), heard only from
  its parent and for its own library. They come as a published index would have them, never with a dev link.
- Any site can frame the page, so the drafts name only the kept extensions under its studio's
  `/published/<library>/extensions/`. The studio's page is on another origin than its API, so the parent isn't checked.

## Channels

- A channel's index is the release's, with paths from the library's folder, which release, when, and its build. Its
  `bundle` names the release's, so a loader reads a small library's widgets in one request, from a file kept for good.
  The studio's `onChannel` reads every widget from it, and from each widget's file when it can't.
- Pointing a channel back is a rollback: nothing else is written. Every deploy is recorded in `deployments.json`.
- With `builds`, it's checked again as it goes: Live with every app the library names, Preview with the one it's
  edited with. Another build that still draws it adds a `note`. One that can't is refused 409.
- `installs/check` is a viewer's to send, as it changes nothing, and checks only the libraries the person may see.

## Going back

- Restoring saves through the store's own saves, with a revision each, and restores the very extension copies the
  release named. What apps load doesn't change.
- Its answer names the extensions it took off the list (`extensionsTakenOff`). The client's `restore` reads the drafts,
  look, layouts and icons first, and its `undo` saves them back. It can't put back an extension's place on the list.
- A release has nothing of the template a copy came from (core's `template`). Restored, rolled back or discarded, a copy
  keeps its draft's, so it's still a copy.

## In the studio

- Each control is off for whoever can't call its route, saying who can (`host.access.whyNotCall`).
- Publish puts the release on Preview, and its toast's **Make it live** points Live at it.
- A webview's library has no Publish, what's live or Releases page. It's published with its library.
- A release names the library's kept extension copies (`keptPaths`), so an app loads the very code it went out with.
- The `releases` service is what the layouts module and the overview read: the client, a library's releases, what's
  live, `discardable`, deploying and restoring.
