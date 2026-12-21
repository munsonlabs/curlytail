# chart-vue

A kit extension written in Vue and built as a web component. It's the `Chart` block: bars or a line from numbers typed or
bound to a list, with labels under them. `src/Chart.ce.vue` is made `<chart-vue>` with Vue's `defineCustomElement`. Its
`<style>` is in the element's shadow, so nothing of the page's styles reaches it but CSS variables. Its colours are the
library's, `--w-accent` and `--w-muted`.

Its build carries no Vue. `sharedFromThePage()` (`@curlytail/studio/vite`) makes each import of Vue a lookup on the page
that loads it: a studio, the example app, or another team's page with the element, each of which shares its own. So readers
download 4 kB, not Vue again, and a page never has two.

```bash
npm run dev    # http://localhost:5211/preview/: the chart in a light and a dark library's look, as you edit (with a Vue of its own)
npm run zip    # builds it, and zips dist/chart.js into dist/chart.zip for a library's Extensions page
npm test       # its numbers, and its build: Vue the page's, its zip an extension whose block joins the example's kit and draws
```

While it's made, a library's Extensions page can link `http://localhost:5211/src/index.ts` instead (a dev link). It's
loaded again as it's rebuilt. A library with a dev link isn't published, as readers couldn't load it.

| File             | What it is                                                              |
| ---------------- | ----------------------------------------------------------------------- |
| `src/`           | The extension (`src/README.md`)                                         |
| `preview/`       | `index.html`, the chart on its own in a light and a dark library's look |
| `vite.config.ts` | `dist/chart.js`, a library build that uses the page's Vue               |

The preview sets the chart's props as Curlytail sets them. The config uses `sharedFromThePage()` for the build only.
