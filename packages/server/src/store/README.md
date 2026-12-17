# server/src/store

`createStore(storage)`: everything the server keeps, as JSON files laid out in one place, over any Storage. Reading is
plain; every change runs through one queue (`changeQueue.ts`), so a change starts only once the one before it has
finished, and two can't both read a file and write over each other. Over storage that can `lock` (R2's), each change
also holds `.change-lock` while it runs, so changes take turns across every Worker too. A change that fails lets go
and lets the next one run.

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

A library's images and fonts are uploaded as base64 (`uploads.ts`) and checked three ways: the name's ending is a kind
kept, the file is no bigger than that kind may be (an image 5 MB, a font 2 MB), and its first bytes are that kind's (a
PNG starts `89 50 4E 47`), as a name can say anything. Each is kept under its name and a fingerprint of its bytes
(`site-logo.k3x9a2b.png`), so the same file is kept once and its address never changes, and published as it's saved,
for apps to load and cache for good; what each is, `{ file, name, size }` or a font's face, is kept beside the
library's drafts. A library's fonts also have a stylesheet made from their faces (`fonts.css`, an `@font-face` each),
made again with every change and gone with the last face. A webview has its library's.

Where each thing is kept (`places.ts`). A library is a folder, so moving it is moving the folder, whatever was kept in
it:

```
libraries.json                    every library: its id, name and when it was made
settings.json                     the studio's own settings: its addresses, branding and each module's part
libraries/<id>/                   what a library keeps while it's edited: drafts.json, layouts.json, theme.json,
                                  icons.json, samples.json, images.json, fonts.json, and preview/, the files its
                                  phone preview reads
libraries/<id>/revisions.json     { drafts, theme, layouts }: how many times each has been saved
libraries/<id>/history/           index.json, its snapshots newest first ({ id, at, updatedAt?, restoredFrom? }), and
                                  <snapshot>.json each, { drafts, theme, layouts } as they were
libraries/<id>/parts/<webview>/   the same for each of its webviews (`news.player`)
libraries/<id>/modules/<module>/  what a module keeps of a library, gone and back with it
modules/<module>/                 what a module keeps of the studio's own
published/<library>/              what apps load: what the studio publishes, images/ and fonts/, the files uploaded,
                                  and fonts.css, made from the fonts
trash/<library>/                  a library deleted in the last 30 days: its libraries/ and published/ folders as they
                                  were, and about.json, its entry with when it went (deletedAt)
```

| File             | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`       | `createStore`: the libraries and what each keeps, read as they are, changed one at a time                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `changeQueue.ts` | `changeQueue(storage)`, which makes a change wait its turn, holding the storage's lock on `CHANGE_LOCK` where it has one                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `json.ts`        | `jsonFiles`: JSON by key, a missing or broken file read as its fallback, and the names just under a folder                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `places.ts`      | Where each thing is kept: a library's folder and its files, a webview's under its library's, and what it published                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `libraries.ts`   | The libraries, made (an id that's a folder's name, never one the server keeps or one taken), and what each keeps; a webview is there whenever its library is                                                                                                                                                                                                                                                                                                                                                                                                |
| `settings.ts`    | The studio's own settings, `{}` before any are saved                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `trash.ts`       | A deleted library, kept in `trash/<id>/` for `KEPT_FOR_DAYS` (30) and brought back from it; those kept longer go whenever the trash is read or added to                                                                                                                                                                                                                                                                                                                                                                                                     |
| `uploads.ts`     | An upload checked, its ending, its size and its first bytes, and the name it's kept under, with its fingerprint                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `images.ts`      | A library's images, newest first, each published as it's saved at `published/<library>/images/<file>`                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `fonts.ts`       | A library's fonts: its faces, each file published at `published/<library>/fonts/<file>`, the stylesheet made from them, and the address of the app's own one                                                                                                                                                                                                                                                                                                                                                                                                |
| `preview.ts`     | A library's preview files, replaced whole, each under a name of its own                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `drafting.ts`    | `KINDS`, a revision for each, a stale save refused, a snapshot restored                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `moduleStore.ts` | `moduleStore(storage, store, name)`, what a module's routes get as their store: the libraries and what each keeps, to read, and its drafts, look, layouts and icons to save (a release put back) through the same revisions and queue; its own part of the settings; JSON files in its own folder of a library (`library(id)`) and of the studio (`studio`), and a library's published folder (`published(id)`); and `oneAtATime`, the store's own queue, for a change of its own to take its turn with every other. Another module's folders it can't name |
| `history.ts`     | Snapshots of a library's drafts, look and layouts, newest first, the newest 50 kept                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
