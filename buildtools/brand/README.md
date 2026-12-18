# Brand

Each Curlytail package's mark, in `docs/public/brand/marks/`: Curlytail's logo (`curlytail.svg` there, drawn by hand) with
the package's glyph cut through a seal in the corner it leaves free. One construction, so the marks read as one family
and a change to the logo reaches every one of them; written by a script, so a new package gets its mark by running it.

```sh
npm run marks   # node buildtools/brand/marks.ts
```

| File        | What it is                                                                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `glyphs.ts` | Each package's glyph by its name without `@curlytail/`, drawn in the seal's 8×8 box (`line` stroked, `fill` filled), and the name its mark says                  |
| `mark.ts`   | `drawMark`, a mark from the logo's paths and a glyph; `markedPackages`, every package, module and app but the third-party ones; `drawMarks`, all of them at once |
| `marks.ts`  | The script: writes every mark, or stops naming a package with no glyph yet                                                                                       |

A package's README shows its mark at the top, from `main` on GitHub so it shows on npm too.
`buildtools/test/marks.spec.ts` holds each mark on disk to what the script draws, and each README to showing it.
