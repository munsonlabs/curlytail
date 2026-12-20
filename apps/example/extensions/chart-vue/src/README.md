# chart-vue/src

`index.ts` is the module a library adds: it defines `<chart-vue>` from `Chart.ce.vue` with the page's Vue and exports
`{ blocks }`, the block's spec and its element. `Chart.ce.vue` is the chart, its spec beside it; `chart.ts` its numbers:
`valuesOf` and `labelsOf` read a list or text, `barsOf` places each bar (a line goes through their tops).
`vite-env.d.ts` lets TypeScript read the `.ce.vue`.
