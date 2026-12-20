# chart-vue

A kit extension written in Vue and built as a web component: the `Chart` block, bars or a line from numbers typed or
bound to a list, with labels under them. `src/Chart.ce.vue` is made `<chart-vue>` with Vue's `defineCustomElement`; its
`<style>` is in the element's shadow, so nothing of the page's styles reaches it but CSS variables (its colours are
the library's, `--w-accent`, `--w-muted`).

Its build carries no Vue: `sharedFromThePage()` (`@curlytail/builds/vite`) makes each import of Vue a lookup on the page
that loads it, a studio, the feed or another team's page with the element, each of which shares its own. So readers
download 4 kB, not Vue again, and a page never has two.

```bash
npm run dev    # http://localhost:5211/preview/: the chart in a light and a dark library's look, as you edit (with a Vue of its own)
npm run zip    # builds it, and zips dist/chart.js into dist/chart.zip for a library's Extensions page
npm test       # its numbers, and its build: Vue the page's, its zip an extension whose block joins the example's kit and draws
```

While it's made, a library's Extensions page can link `http://localhost:5211/src/index.ts` instead (a dev link), loaded
again as it's rebuilt; a library with a dev link isn't published, as readers couldn't load it.

| File             | What it is                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| `src/`           | The extension (`src/README.md`)                                                                               |
| `preview/`       | `index.html`, the chart on its own in a light and a dark library's look, its props set as Curlytail sets them |
| `vite.config.ts` | `dist/chart.js`, a library build with Vue the page's (`sharedFromThePage()`, for the build only)              |
