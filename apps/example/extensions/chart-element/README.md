# chart-element

A kit extension that's a web component: one file, `chart-element.js`, with no build and nothing of Vue or Curlytail.
It defines `<chart-sparkline>` as it loads and names it as the `Sparkline` block's `element`: its `values` (a list, or
text, `3, 7, 5`) drawn as a line, its last one and its `label` above it, in the library's accent. Its label is set as
text, never as HTML, as an editor types it.

```bash
npm run zip    # dist/chart-element.zip: drop it on a library's Extensions page
npm test       # its line and values, and its zip taken as an extension whose block joins the example's kit
```

Made with Lit, Stencil or React's custom-element wrappers, an extension is the same: a module that defines its element
and exports `{ blocks }` naming it. The same chart written in Vue is `../chart-vue`.
