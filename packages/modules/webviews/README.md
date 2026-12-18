<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/webviews.svg" width="176" height="176" alt="Curlytail Webviews">

# @curlytail/webviews

</div>

Webviews, a module of the studio: the pages an app opens whole (a story page, a player), edited in the studio as
libraries of their own. Each library has its own copy of each webview (`news.story-page`), in its look, released with
it, so what's on a channel is always a library and its webviews together. Leave it out and libraries are the app's
alone.

## Using it

A studio has it when it's in its pages' list of modules; it has no server part, as a webview's library is kept and
released with its library's:

```ts
// The pages' (apps/studio/src/modules.ts)
import webviews from '@curlytail/webviews/studio'
export const studioModules = [webviews]
```

An app says its webviews in its studio entry: `defineApp({ webviews: [{ id, name, kit, widgets, samples, parts }] })`
(`@curlytail/builds/app`), `parts` the widgets (by id) or layouts (`{ layout: id }`) its page draws by name.

## Entries

| Entry      | What it is                                                                                                                                                                                                                                            |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./client` | With no studio page open: `webviewParts(client, owner, webviews)`, what a release of a library takes of each of its app's webviews, its drafts as saved (else its own) or why it can't go, as Publish sends them; `missingParts` and `webviewLibrary` |
| `./studio` | Its studio part (`defineModule`): a library's Webviews tab, a webview's page whole on its overview and in the editor's Page panel, and `webviews`, a service: each library's webviews, what each is edited with, and what a release takes of them     |

## In the studio

- **Webviews**, a library's tab (`/libraries/<library>/webviews`, not a webview's): a card for each of its app's
  webviews, drawn with the first of its widgets a sample takes, whether it's started and whether what's live has it.
  **Start** saves the webview's own widgets and layouts as its library's drafts the first time; then **Open** goes to
  its overview, a library of its own: named for both (`News · Reels`), its library's look under its own, its library's
  extensions' blocks in its kit.
- **Its page**: where the library's app installs it (`app.json`'s `webviews`, `webviewPages`), else, for an app that
  installs none, the address Settings keeps for it (a row a webview, by its id, under Addresses), or, on the phone, where
  another of its library's apps installs it (`urlIn`), tried with `?preview`
  on the drafts or a channel (`?library=…&channel=…`), on a phone, a tablet or a desktop, scaled to fit: on a webview's
  overview (`library-overview`), and in the editor's **Page** panel (P), where, with the pointer on Select, a click on
  the page opens the widget it lands on with its node picked (`listenForPicking` on the page's side). On **Drafts**,
  the first it's shown on, the page draws what's being edited before anything is published: the studio posts it the
  drafts (`postDrafts`) when it says it's ready and at each edit, in its library's look under its own, with its
  layouts and the library's kept extensions, so a widget using an extension's block draws as it will once published (`useWebview` on `?channel=drafts`, on the page's side). The Page panel posts the editor's own as they're edited; the overview,
  those it draws.
- **Kept parts**: the widgets its page draws by name can't be deleted in the editor (`keptParts`).
- **`webviews`**, the service: `list(library)`, the library's webviews; `webviewOf(id)`; `workspaceFor(id)`, what a
  webview's library is edited with (its kit, widgets, layouts, samples, context, look, `owner`, `title`, `group`,
  `switcher` and `keptParts`), made again for another build of its app; `addressRows()`, Settings' row for each webview of any library's app; `pageLookOf(id)`, what its page draws its drafts with besides them (its library's look, icons and kept extensions, by address, its layouts); and
  `releaseParts(library)`, what a release
  takes of each, its drafts (else its own widgets) and layouts in its own look (a release puts it over its library's), or why it can't go: a part its page
  draws that its drafts haven't got. The releases module publishes them with the library, each checked against what
  the installed build's page of it can draw.
