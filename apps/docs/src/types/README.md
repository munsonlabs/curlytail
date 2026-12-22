# docs/src/types

What the site shares between the app and the build that reads its Markdown.

| File            | What it is                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------- |
| `site.ts`       | The site's map: each page, the tabs, the tree's groups                                            |
| `virtual.d.ts`  | The build's modules: `virtual:docs-site` (the map, each page's module), its icons and its samples |
| `vite-env.d.ts` | Vite's client types, and a `.vue` file's, with a block's `spec`                                   |
