# Brand

Curlytail's logo and each package's mark, drawn from it. A mark is the logo with the package's glyph cut through a seal
in the corner the logo leaves free. So the marks read as one family, and a change to the logo reaches every one.

A script writes them, so a new package gets its mark by running it.

```sh
npm run marks   # node buildtools/brand/marks.ts
```

| File          | What it is                                                                    |
| ------------- | ----------------------------------------------------------------------------- |
| `marks/`      | The marks the script writes, and `curlytail.svg`, the logo, drawn by hand     |
| `favicon.svg` | The logo as a favicon                                                         |
| `glyphs.ts`   | Each package's glyph, drawn in the seal's 8×8 box, and the name its mark says |
| `mark.ts`     | `drawMark`, a mark from the logo's paths and a glyph, and the packages marked |
| `marks.ts`    | The script: writes every mark, or stops naming a package with no glyph yet    |

**`glyphs.ts`** names each glyph by its package's name without `@curlytail/`. A glyph's `line` is stroked and its `fill`
filled.

**`mark.ts`.** `markedPackages` is every package, module and app but the example's. `drawMarks` draws all of
them at once.

A package's README shows its mark at the top, from `main` on GitHub, so it shows on npm too.
`buildtools/test/marks.spec.ts` holds each mark on disk to what the script draws, and each README to showing it.

The docs site (`apps/docs`) serves `marks/` at `/brand/marks/`, and draws the logo in its header from `curlytail.svg`.
