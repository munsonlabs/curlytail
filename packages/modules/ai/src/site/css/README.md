# css

What a site's CSS says, read from its text: plain functions, fetching nothing.

- `summary.ts` counts its most used colours, fonts, radii and custom properties, and finds its `theme-color` and
  whether it has a dark mode (`summariseCss`).
- `fonts.ts` reads its `@font-face`s, each with the best file it has (`fontFaces`), and a stack's first family
  (`firstFamily`).

`../site.ts` gathers the CSS (a page's `<style>`s and stylesheets) and hands it to both.
