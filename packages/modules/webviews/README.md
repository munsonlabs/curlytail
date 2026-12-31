<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/webviews.svg" width="176" height="176" alt="Curlytail Webviews">

# @curlytail/webviews

</div>

Webviews, a module of the studio: the pages an app opens whole (a story page, a player), edited as libraries of their
own.

In the docs: [Webviews](https://curlytail-docs.pages.dev/studio-package/the-studio/webviews).

| Entry      | What it is                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `./client` | What a release of a library takes of its webviews, with no studio page open (`webviewParts`)     |
| `./studio` | Its studio part (`defineModule`): the Webviews tab, a webview's page, and the `webviews` service |

It has no server part: a webview's library is kept and released with its library's, so in the API it's its name alone.

## Changing it

- **A library and its webviews go together.** Each library has its own copy of each webview (`news.story-page`), in
  its look, released with it. So what's on a channel is always a library and its webviews together.
- **Its page is found** where the library's app installs it (`app.json`'s `webviews`), else at the address Settings
  keeps for it, else, on the phone, where another of its library's apps installs it (`urlIn`).
- **On Drafts** the studio posts the page its drafts (`postDrafts`) when it says it's ready and at each edit. They
  come in its library's look under its own, with its layouts and the library's kept extensions, so a widget using an
  extension's block draws as it will once published. The page's side is the releases module's `useWebview` on
  `?channel=drafts`.
- A click on the page with Select opens the widget it lands on (the releases module's `listenToStudio`, on the
  page's side).
- **Kept parts.** The widgets its page draws by name can't be deleted or renamed in the editor (`keptParts`), a layout
  part's by its drafts' layout, read as the editor opens. A release whose webview would miss one is refused.

**`webviews`, the service**, is how the releases and AI modules and the host reach it:

| Function                | What it gives                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `list(library)`         | The library's webviews                                                             |
| `webviewOf(id)`         | A webview                                                                          |
| `workspaceFor(id)`      | What a webview's library is edited with, made again for another build of its app   |
| `addressRows()`         | Settings' row for each webview of any library's app                                |
| `pageLookOf(id)`        | Its library's look, icons, kept extensions and its layouts, for its page on Drafts |
| `releaseParts(library)` | Its drafts (else its own widgets) and layouts in its own look, or why it can't go  |
| `aiOf(library)`         | Its webview's words for the AI, laid over its app's, for a webview's library       |
