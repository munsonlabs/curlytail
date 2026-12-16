# server/src/store

`createStore(storage)`: everything the server keeps, as JSON files laid out in one place, over any Storage. Reading is
plain; every change runs through one queue (`changeQueue.ts`), so a change starts only once the one before it has
finished, and two can't both read a file and write over each other. A change that fails lets the next one run.

Drafting (`drafting.ts`) keeps a revision for each kind a library edits as drafts, its widgets, look and layouts: a save
sent with the revision it was made from is refused (409, in a sentence) once someone else has saved since, rather than
written over their work, and a save answers the next revision. Every save snapshots the three together (`history.ts`),
a burst within five minutes updating the newest snapshot, and a library keeps its newest 50; restoring one puts all
three back, as a snapshot of its own, so it can be undone.

Deleting a library moves it to the trash (`trash.ts`): its folder, whatever was kept in it, and what it published, with
its entry in `libraries.json`, all to `trash/<id>/`, kept for 30 days. Everything is copied there before anything is
removed, so a move cut short leaves the library twice, never nowhere. Restoring it moves it all home, published files
too, so the apps loading it find it again; one made since with its id is never written over (409). Deleting it again
replaces the older copy. Nothing runs on a timer: what's been kept longer than 30 days goes whenever the trash is read
or added to.

Where each thing is kept (`places.ts`). A library is a folder, so moving it is moving the folder, whatever was kept in
it:

```
libraries.json                    every library: its id, name and when it was made
libraries/<id>/                   what a library keeps while it's edited: drafts.json, layouts.json, theme.json,
                                  icons.json, samples.json, and preview/, the files its phone preview reads
libraries/<id>/revisions.json     { drafts, theme, layouts }: how many times each has been saved
libraries/<id>/history/           index.json, its snapshots newest first ({ id, at, updatedAt?, restoredFrom? }), and
                                  <snapshot>.json each, { drafts, theme, layouts } as they were
libraries/<id>/parts/<webview>/   the same for each of its webviews (`news.player`)
libraries/<id>/<module>/          what a module keeps of a library
published/<library>/              what apps load
trash/<library>/                  a library deleted in the last 30 days: its libraries/ and published/ folders as they
                                  were, and about.json, its entry with when it went (deletedAt)
```

| File             | What it is                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.ts`       | `createStore`: the libraries and what each keeps, read as they are, changed one at a time                                                                    |
| `changeQueue.ts` | `changeQueue()`, which makes a change wait its turn                                                                                                          |
| `json.ts`        | `jsonFiles`: JSON by key, a missing or broken file read as its fallback, and the names just under a folder                                                   |
| `places.ts`      | Where each thing is kept: a library's folder and its files, a webview's under its library's, and what it published                                           |
| `libraries.ts`   | The libraries, made (an id that's a folder's name, never one the server keeps or one taken), and what each keeps; a webview is there whenever its library is |
| `trash.ts`       | A deleted library, kept in `trash/<id>/` for `KEPT_FOR_DAYS` (30) and brought back from it; those kept longer go whenever the trash is read or added to      |
| `preview.ts`     | A library's preview files, replaced whole, each under a name of its own                                                                                      |
| `drafting.ts`    | `KINDS`, a revision for each, a stale save refused, a snapshot restored                                                                                      |
| `history.ts`     | Snapshots of a library's drafts, look and layouts, newest first, the newest 50 kept                                                                          |
