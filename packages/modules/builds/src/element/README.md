# builds/src/element

The `./element` entry: what an install's element is built from, so a plain page draws a library's widgets and layouts
with the app's kit.

| File                | What it is                                                                                                                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`          | The entry: `defineInstallElement` and `indexAt`                                                                                                                                                                                        |
| `installElement.ts` | `defineInstallElement(app, { studio, stylesheet })`: core's `<curlytail-widget>` and `<curlytail-layout>` with the app's kit; `indexAt(studio)`, where each library's channel is published there, a channel it hasn't got its live one |
