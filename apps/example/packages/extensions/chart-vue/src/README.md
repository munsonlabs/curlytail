# chart-vue/src

`index.ts` is the module a library adds. It defines `<chart-vue>` from `Chart.ce.vue` with the page's Vue, and exports
`{ blocks }`: the block's spec and its element.

`Chart.ce.vue` is the chart, with its spec beside it. `chart.ts` works out its numbers. `valuesOf` and `labelsOf` read a
list or text, and `barsOf` places each bar. A line goes through the bars' tops.

`vite-env.d.ts` lets TypeScript read the `.ce.vue`.
