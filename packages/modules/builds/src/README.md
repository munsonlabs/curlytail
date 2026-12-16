# builds/src

Each file at the top is an entry or what one exports: `index.ts` reads an install, `app.ts` is `defineApp` (importing
nothing, as a studio entry carries it), and `vite/` is the `./vite` entry, everything Node.

| File or folder   | What it holds                                                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `appJson.ts`     | `readAppJson`: `app.json` as this Curlytail reads it (format 0's webview ids made pages), or why not; `APP_JSON_FORMAT`                 |
| `previewPage.ts` | `previewPage`: the page a phone preview opens for a library, its placeholders filled                                                    |
| `app.ts`         | `defineApp`: an app's studio entry checked, a sentence for its first wrong key                                                          |
| `types/`         | `AppJson`, `App`, `PreviewFor`, and `Read`, what's read or why not                                                                      |
| `vite/`          | `installApp`, the Vite plugin (`installApp.ts`), leaving Vue and Curlytail out of the entry (`sharedModules.ts`), and `writeAppJson.ts` |
