<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/webviews.svg" width="176" height="176" alt="Curlytail Webviews">

# @curlytail/webviews

</div>

Webviews, a module of the studio: the pages an app opens whole (a story page, a player), edited in the studio as
libraries of their own.

Each library has its own copy of each webview (`news.story-page`), in its look, released with it. So what's on a channel
is always a library and its webviews together. Leave the module out and libraries are the app's alone.

## Using it

A studio has it when it's in its pages' list of modules. It has no server part, as a webview's library is kept and
released with its library's.

```ts
// The pages' (apps/studio/src/modules.ts)
import webviews from '@curlytail/webviews/studio'
export const studioModules = [webviews]
```

An app says its webviews in its studio entry: `defineApp({ webviews: [{ id, name, kit, widgets, samples, parts }] })`
(`@curlytail/builds/app`). A webview's `parts` are the widgets (by id) or layouts (`{ layout: id }`) its page draws by
name.

## Entries

| Entry      | What it is                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `./client` | What a release of a library takes of its webviews, with no studio page open                      |
| `./studio` | Its studio part (`defineModule`): the Webviews tab, a webview's page, and the `webviews` service |

- **`./client`.** `webviewParts(client, owner, webviews)` gives what a release takes of each of the app's webviews, as
  Publish sends them. That's its drafts as saved (else its own), or why it can't go. It also exports `missingParts` and
  `webviewLibrary`.
- **`./studio`** adds a library's Webviews tab, and a webview's page whole on its overview and in the editor's Page
  panel. Its `webviews` service gives each library's webviews, what each is edited with, and what a release takes of
  them.

## In the studio

**Webviews** is a library's tab (`/libraries/<library>/webviews`, not a webview's). It has a card for each of its app's
webviews, drawn with the first of its widgets a sample takes. Each card says whether it's started, and whether what's
live has it.

- **Start** saves the webview's own widgets and layouts as its library's drafts, the first time.
- Then **Open** goes to its overview. It's a library of its own, named for both (`News · Reels`), with its library's
  look under its own and its library's extensions' blocks in its kit.

**Its page** is found in this order:

1. where the library's app installs it (`app.json`'s `webviews`, `webviewPages`);
2. for an app that installs none, the address Settings keeps for it (a row a webview, by its id, under Addresses);
3. on the phone, where another of its library's apps installs it (`urlIn`).

The page is tried with `?preview`, on the drafts or a channel (`?library=…&channel=…`). It's shown on a phone, a tablet
or a desktop, scaled to fit, in two places:

- on a webview's overview (`library-overview`);
- in the editor's **Page** panel (P). With the pointer on Select, a click on the page opens the widget it lands on, with
  its node picked (`listenForPicking` on the page's side).

**On Drafts**, the first channel it's shown on, the page draws what's being edited before anything is published.

- The studio posts it the drafts (`postDrafts`) when it says it's ready, and at each edit.
- They come in its library's look under its own, with its layouts and the library's kept extensions. So a widget using
  an extension's block draws as it will once published (`useWebview` on `?channel=drafts`, on the page's side).
- The Page panel posts the editor's own drafts as they're edited. The overview posts those it draws.

**Kept parts.** The widgets its page draws by name can't be deleted in the editor (`keptParts`).

**`webviews`, the service:**

| Function                | What it gives                                            |
| ----------------------- | -------------------------------------------------------- |
| `list(library)`         | The library's webviews                                   |
| `webviewOf(id)`         | A webview                                                |
| `workspaceFor(id)`      | What a webview's library is edited with                  |
| `addressRows()`         | Settings' row for each webview of any library's app      |
| `pageLookOf(id)`        | What its page draws its drafts with, besides them        |
| `releaseParts(library)` | What a release takes of each webview, or why it can't go |

- `workspaceFor` gives its kit, widgets, layouts, samples, context, look, `owner`, `title`, `group`, `switcher` and
  `keptParts`. It's made again for another build of its app.
- `pageLookOf` gives its library's look, icons and kept extensions (by address), and its layouts.
- `releaseParts` gives its drafts (else its own widgets) and layouts, in its own look; a release puts that over its
  library's. It can't go when its page draws a part its drafts haven't got.
- The releases module publishes them with the library. Each is checked against what the installed build's page of it
  can draw.
