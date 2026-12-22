<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/core.svg" width="176" height="176" alt="Curlytail Core">

# @curlytail/core

</div>

Widgets as data: JSON trees of blocks bound to an app's composables, drawn by `<Widget>`.

In the docs: [Core](https://curlytail-docs.pages.dev/core/getting-started/introduction), its
[concepts](https://curlytail-docs.pages.dev/core/concepts/overview) and its
[entries](https://curlytail-docs.pages.dev/core/features/entries).

| Entry             | What it's for                                                                     |
| ----------------- | --------------------------------------------------------------------------------- |
| `@curlytail/core` | Drawing widgets: `<Widget>`, a kit, its blocks and themes, and the library loader |
| `./editing`       | What an editor, a script or a test imports beside it                              |
| `./definitions`   | Reading widgets in Node, with nothing of Vue                                      |
| `./layout`        | `<Layout>` and what places a page's items                                         |
| `./icon`          | The Icon and IconButton blocks, drawn by `@munsonlabs/sigil`                      |
| `./video`         | The Video block, drawn by `@munsonlabs/video-player`                              |
| `./embeds`        | A page, inline HTML and a post on X, each made by a kit                           |
| `./forms`         | A search box                                                                      |
| `./starter`       | JSON components of Curlytail's own blocks any kit can start from                  |
| `./extensions`    | Finding, checking and zipping a kit extension, with nothing of Vue                |
| `./element`       | `<curlytail-widget>` and `<curlytail-layout>` for a page with no Vue              |
| `./shared`        | What a host shares with code built without Vue and Curlytail                      |
| `./style.css`     | Every token's default and every block's CSS, imported once by an app              |

## Changing it

- Each entry is for one thing, so an app downloads only what it uses. An app with no icons or videos builds without
  sigil or the video player (`buildtools/checks/bareApp.ts`).
- The main entry is kept small. `test/entries.spec.ts` pins its names, so adding one fails until it's meant, and checks
  no other entry repeats them (nor the editing entry's, for `./layout`, `./element` and the optional ones). What nothing
  outside core uses isn't exported at all.
- What a reader's page downloads of each entry, and of the stylesheet, has a budget in `size-budget.json`
  (`buildtools/checks/size.ts`).
- `npm run check:api`, in `apps/docs`, fails until a name added to an entry is on its API page, or one taken out is gone.
- `test/shared.spec.ts` fails until an entry added to `package.json` is in `SHARED_MODULES`. `OPTIONAL_MODULES` (icon,
  video) are shared only once the page has loaded them, so an app's bundler never looks for a peer it hasn't got.
- `./definitions` and `./extensions` import nothing of Vue, so a server or a script reads them in Node.
