# builds/src/element

The `./element` entry: what an install's element is built from, so a plain page draws a library's widgets and layouts
with the app's kit.

| File                | What it is                                                                   |
| ------------------- | ---------------------------------------------------------------------------- |
| `index.ts`          | The entry: `defineInstallElement`                                            |
| `installElement.ts` | `defineInstallElement(app, { studio, stylesheet })`, `indexAt` and `fontsAt` |

`defineInstallElement` gives core's `<curlytail-widget>` and `<curlytail-layout>` with the app's kit. `indexAt(studio)`
is where each library's channel is published at the studio. For a channel the library hasn't got, it's the live one.
`fontsAt(studio)` is where its `fonts.css` is, which each element adds to the page's head.
