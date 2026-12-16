# server/src/store

`createStore(storage)`: everything the server keeps, as JSON files laid out in one place, over any Storage. Reading is
plain; every change runs through one queue (`changeQueue.ts`), so a change starts only once the one before it has
finished, and two can't both read a file and write over each other. A change that fails lets the next one run.

Where each thing is kept (`places.ts`). A library is a folder, so deleting it is deleting the folder, whatever was kept
in it:

```
libraries.json                    every library: its id, name and when it was made
libraries/<id>/                   what a library keeps while it's edited: drafts.json, layouts.json, theme.json,
                                  icons.json, samples.json, and preview/, the files its phone preview reads
libraries/<id>/parts/<webview>/   the same for each of its webviews (`news.player`)
libraries/<id>/<module>/          what a module keeps of a library
published/<library>/              what apps load
```

| File             | What it is                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.ts`       | `createStore`: the libraries and what each keeps, read as they are, changed one at a time                                                                                |
| `changeQueue.ts` | `changeQueue()`, which makes a change wait its turn                                                                                                                      |
| `json.ts`        | `jsonFiles`: JSON by key, a missing or broken file read as its fallback, and the names just under a folder                                                               |
| `places.ts`      | Where each thing is kept: a library's folder and its files, a webview's under its library's                                                                              |
| `libraries.ts`   | The libraries, made (an id that's a folder's name, never one the server keeps or one taken) and deleted, and what each keeps; a webview is there whenever its library is |
| `preview.ts`     | A library's preview files, replaced whole, each under a name of its own                                                                                                  |
