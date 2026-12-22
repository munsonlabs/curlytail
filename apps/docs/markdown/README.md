# docs/markdown

Reading `content/` as the site's built, in Node: the site's map, and each page's Markdown made into a Vue component.
The Vite plugin (`plugin.ts`) serves both to the app, and `@vitejs/plugin-vue` compiles each page after it.

| File             | What it is                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `plugin.ts`      | The plugin: a page's module, `virtual:docs-site`, `-icons` and `-samples`, read again on a change |
| `samples.ts`     | `src/sample/`'s files highlighted, for the home page to show as code                              |
| `readSite.ts`    | Every page in order, its tab and group from the folders and their `.navigation.yml`               |
| `renderPage.ts`  | A page's Markdown as a Vue template: anchors, code, callouts, steps, the site's components        |
| `blocks.ts`      | A page's `::name` … `::` and `:name` components, and the Markdown around and inside them          |
| `headingIds.ts`  | A heading's anchor, made as the site always has                                                   |
| `highlight.ts`   | Code highlighted by shiki, light and dark at once                                                 |
| `frontMatter.ts` | A page's front matter, and its Markdown after it                                                  |
| `icons.ts`       | Every Lucide icon the site draws, as SVG, for pegboard to draw without a network                  |

A page is made in this order:

1. Its front matter is read off, and its Markdown cut into blocks: the components it names, and Markdown.
2. Each block of Markdown is HTML (marked). A heading gets its anchor, and a block of code becomes `ProseCode`.
3. Each component becomes its tag: a callout `ProseCallout`, steps `ProseSteps`, anything else the site's own.
4. The code is highlighted, and the page's module is that HTML as its template, its code in its script.

`{{` in a page's words is written as entities, so Vue never reads it as its own. A `<` in its code is `<` in the
script, so an example's `</script>` doesn't end it.
