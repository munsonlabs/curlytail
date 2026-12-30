# example-clips

A webview: the short videos the example app opens whole, a reader swiping up through them one a screen. The page is
this code: which clips, which one plays, and the app's bridge. What it draws over each clip is the parts each library
publishes for it, by name. So an editor changes them in the studio, under the library's **Webviews**, with no new app.

| File                 | What it is                                                        |
| -------------------- | ----------------------------------------------------------------- |
| `index.html`, `src/` | The page (`src/README.md`): the clips, each drawn under its parts |
| `vite.config.ts`     | Its own config, with a Vue plugin of its own                      |

Over each clip it draws the library's `rail` down the right, `info` at the foot with the `aboveInfo` spot over it, and
`extra` in the top corner. Each is a `ClipArea`, a region, so an editor drops blocks into any of them and reorders them.

It's built into the app's install as the story page is (`../story-page/README.md`), at `webviews/clips/`, and opened
there with `?library=` and, for the clip it starts on, `?clip=`.

`npm test` draws its parts from a studio answered in memory.
