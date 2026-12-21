# server/src/store

`createStore(storage)`: everything the server keeps, as JSON files laid out in one place, over any Storage.

**Changes take turns.** Reading is plain, but every change runs through one queue (`changeQueue.ts`). A change starts
only once the one before it has finished, so two can't both read a file and write over each other. Over storage that can
`lock` (R2's), each change also holds `.change-lock` while it runs, so changes take turns across every Worker too. A
change that fails lets go, and lets the next one run.

**Revisions.** Drafting (`drafting.ts`) keeps a revision for each kind a library edits as drafts: its widgets, look and
layouts. A save is sent with the revision it was made from. Once someone else has saved since, it's refused (409, in a
sentence) rather than written over their work. A save answers with the next revision.

**History.** Every save snapshots the three together (`history.ts`). A burst of saves within five minutes updates the
newest snapshot, and a library keeps its newest 50. Restoring one puts all three back, as a snapshot of its own, so it
can be undone.

**The trash.** Deleting a library moves it to `trash/<id>/` (`trash.ts`), kept for 30 days. That's its folder, whatever
was kept in it, what it published, and its entry in `libraries.json`.

- Everything is copied there before anything is removed, so a move cut short leaves the library twice, never nowhere.
- Restoring it moves it all home, published files too, so the apps loading it find it again. A library made since with
  its id is never written over (409).
- Deleting it again replaces the older copy.
- Nothing runs on a timer. What's been kept longer than 30 days goes whenever the trash is read or added to.

**Uploads.** A library's images and fonts are uploaded as base64 (`uploads.ts`), and checked three ways, as a name can
say anything:

- the name's ending is a kind that's kept;
- the file is no bigger than that kind may be (an image 5 MB, a font 2 MB);
- its first bytes are that kind's (a PNG starts `89 50 4E 47`).

Each is kept under its name and a fingerprint of its bytes (`site-logo.k3x9a2b.png`), so the same file is kept once and
its address never changes. It's published as it's saved, for apps to load and cache for good.

- What each is, `{ file, name, size }` or a font's face, is kept beside the library's drafts.
- A library's fonts also have a stylesheet made from their faces (`fonts.css`, an `@font-face` each). It's made again
  with every change, and gone with the last face. A webview has its library's.

**Where each thing is kept** (`places.ts`). A library is a folder, so moving it is moving the folder, whatever was kept
in it:

```
libraries.json                    every library: its id, name and when it was made
settings.json                     the studio's own settings: its addresses, branding and each module's part
libraries/<id>/                   what a library keeps while it's edited: drafts.json, layouts.json, theme.json,
                                  theme-template.json (the template's look it last took), icons.json, samples.json,
                                  images.json, fonts.json, and preview/, the files its phone preview reads
libraries/<id>/revisions.json     { drafts, theme, layouts }: how many times each has been saved
libraries/<id>/access.json        { everyone, shares: [{ who, role }] }: who it's shared with, where there are roles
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

| File             | What it is                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| `index.ts`       | `createStore`: the libraries and what each keeps, read as they are, changed one at a time                  |
| `changeQueue.ts` | `changeQueue(storage)`, making a change wait its turn, holding `CHANGE_LOCK` where it can                  |
| `json.ts`        | `jsonFiles`: JSON by key, a missing file read as its fallback and a broken one thrown, and the names in a folder |
| `places.ts`      | Where each thing is kept: a library's folder and files, a webview's, and what it published                 |
| `libraries.ts`   | The libraries, made, and what each keeps; a webview is there whenever its library is                       |
| `access.ts`      | Who each library is shared with, `access.json` in its folder                                               |
| `settings.ts`    | The studio's own settings, `{}` before any are saved                                                       |
| `trash.ts`       | A deleted library, kept in `trash/<id>/` for `KEPT_FOR_DAYS` (30) and brought back from it                 |
| `uploads.ts`     | An upload checked (its ending, size and first bytes), and the name it's kept under                         |
| `images.ts`      | A library's images, newest first, each published as it's saved                                             |
| `fonts.ts`       | A library's fonts: its faces and files, the stylesheet made from them, and the app's own                   |
| `preview.ts`     | A library's preview files, replaced whole, each under a name of its own                                    |
| `drafting.ts`    | `KINDS`, a revision for each, a stale save refused, a snapshot restored                                    |
| `moduleStore.ts` | `moduleStore(storage, store, name, access)`, a module's store, made for a request                          |
| `history.ts`     | Snapshots of a library's drafts, look and layouts, newest first, the newest 50 kept                        |

**`libraries.ts`.** A new library's id must be a folder's name, never one the server keeps, and not one that's taken.

**`access.ts`.** A webview's is its library's. It's kept in the library's folder, so it goes to the trash and back with
it. There's nothing for a library made before it was shared. It also reads one in the trash, and who it was shared with.

**`trash.ts`.** Those kept longer than 30 days go whenever the trash is read or added to.

**`uploads.ts`.** The name it's kept under has its fingerprint.

**`images.ts` and `fonts.ts`.** An image is published at `published/<library>/images/<file>`, and a font file at
`published/<library>/fonts/<file>`. A library's fonts also keep the address of the app's own stylesheet.

**`moduleStore.ts`** is what a module's routes get as their store. It has:

- whether a library's there, and what each keeps, to read. It never lists them all: that's `sharing`'s.
- a library's drafts, look, layouts and icons to save (a release put back), through the same revisions and queue;
- its own part of the settings;
- JSON files in its own folder of a library (`library(id)`) and of the studio (`studio`), and in a library's published
  folder (`published(id)`);
- `oneAtATime`, the store's own queue, for a change of its own to take its turn with every other.

It can't name another module's folders. `sameRequestStore` is another module's store for the same request, for a
service, and `requestOf` is the request one was made for.
