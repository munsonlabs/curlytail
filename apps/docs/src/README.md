# docs/src

The site as a Vue app: a route for each page in `content/`, every page inside pegboard's `DocsLayout`. It's made the
same for the browser (`main.ts`) and for the build drawing each page as HTML (`server.ts`).

| File or folder     | What it is                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| `createSite.ts`    | The app and its router, a route for each page, the icons it draws added to pegboard's               |
| `main.ts`          | The browser's: hydrates a built page, or draws one from nothing on the dev server                   |
| `server.ts`        | The build's: a page at an address as HTML                                                           |
| `App.vue`          | `BaseApp` and `DocsLayout`: the header, its tabs, the tree, the page, "On this page", the footer    |
| `MarkdownPage.vue` | What every Markdown page is drawn in: its head, its words, its links, the pages around it           |
| `navigation.ts`    | The tabs, the tree, the pages around one, search's index, and where a page is edited on GitHub      |
| `pageTitle.ts`     | A page's title in the browser's tab                                                                 |
| `SiteFooter.vue`   | The footer's pills: the mark and licence, links to the docs and beyond, and back to top             |
| `SiteLogo.vue`     | The header's logo, `SiteMark.vue` (drawn from `buildtools/brand/marks/curlytail.svg`) and the name  |
| `NotFound.vue`     | The page for an address with none                                                                   |
| `markdown/`        | The components a page's Markdown names, the home page's parts                                       |
| `exampleApp.ts`    | The example app as it's deployed, which the home page's phone shows, and the library its feed draws |
| `sample/`          | The home page's sample: a recipes kit, the widget its hero draws, and the code its steps show       |
| `types/`           | The site's map, the build's virtual modules, and Vite's client types                                |

A page's module is its Markdown made into a component (`markdown/plugin.ts`, beside `src/`): its words as the
template, inside `MarkdownPage`, which finds the page in the site's map (`virtual:docs-site`) by its address.

- The router has a route for each page, loading its module when it's first opened.
- A link in a page's words goes through the router too (`Prose`), so the page changes without loading again.
- The header's theme menu is pegboard's. `index.html` sets the scheme before the page is drawn, so it never flashes.

**`SiteFooter.vue`** fills `DocsLayout`'s footer with pills, as its header has: stacked and centred on a phone, side by
side from 75rem. Back to top is a plain `#top` link, the layout's own id, which glides there once the script runs, unless
the reader asked for less motion.
