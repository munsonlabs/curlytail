---
'@munsonlabs/pegboard': minor
---

`BaseIcon` draws through `@munsonlabs/sigil` in place of `@iconify/vue`. The Lucide icons pegboard's own parts draw are
bundled as SVG in its `lucide` library and drawn on their first frame. `@munsonlabs/sigil` is now a peer dependency and
`@iconify/vue` no longer is: an app adds its own icons with sigil's `register`, adds Lucide icons beside pegboard's with
`addLucideIcons`, and swaps any icon with `override`. A name nobody registered draws an empty square and fetches
nothing.
