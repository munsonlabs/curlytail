# server/src/store

`createStore(storage)`: everything the server keeps, as JSON files laid out in one place, over any Storage.

- **Changes take turns** through one queue (`changeQueue.ts`), so two can't both read a file and write over each other.
  Over storage that can `lock` (a folder's, R2's and S3's), each also holds `.change-lock`, so they take turns across
  processes too. A change that fails lets go.
- **Raw and queued.** Each part's own store (`libraries.ts`, `fonts.ts`…) writes its files directly, never queued,
  whatever its functions are called. Only `createStore`'s functions take turns, so a route or a module calls only
  those. A new library and who it's shared with are one change (`create(given, sharedWith)`).
- **Revisions.** Drafts, look and layouts each have one (`drafting.ts`). A save sent with an older one is refused (409, in
  a sentence) rather than written over someone's work.
- **History.** Every save snapshots the three (`history.ts`). Saves within five minutes update the newest snapshot, and
  the newest 50 are kept. Restoring one is a snapshot of its own, so it can be undone. A module's restore (a release
  put back) calls `newHistoryStep` first, so the snapshot of what it replaces stays as it was.
- **The trash** (`trash.ts`) keeps a library 30 days. What's older goes whenever the trash is read or added to, never
  on a timer. Everything is copied there before anything is removed, so a move cut short leaves it twice, never
  nowhere. A new library can't take the id of one in the trash (409), and restoring never writes over a library still
  there (409). Whether the trash holds an id is one file read, its `about.json`, never the whole trash listed.
- **Uploads** (`uploads.ts`) are checked by ending, size (an image 5 MB, a font 2 MB) and first bytes, as a name can say
  anything. Each is kept under a fingerprint of its bytes, published as it's saved, so its address never changes.
- **Fonts** also get `fonts.css`, an `@font-face` each, made again with every change. A webview has its library's.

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

| File             | What it is                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `index.ts`       | `createStore`: the libraries and what each keeps, read as they are, changed one at a time                        |
| `changeQueue.ts` | `changeQueue(storage)`, making a change wait its turn, holding `CHANGE_LOCK` where it can                        |
| `json.ts`        | `jsonFiles`: JSON by key, a missing file read as its fallback and a broken one thrown, and the names in a folder |
| `places.ts`      | Where each thing is kept: a library's folder and files, a webview's, what it published, and the trash            |
| `libraries.ts`   | The libraries, made, and what each keeps; a webview is there whenever its library is                             |
| `settings.ts`    | The studio's own settings, `{}` before any are saved                                                             |
| `sharing.ts`     | Who each library is shared with, `access.json` in its folder                                                     |
| `trash.ts`       | A deleted library, kept in `trash/<id>/` for `KEPT_FOR_DAYS` (30) and brought back from it                       |
| `uploads.ts`     | An upload checked (its ending, size and first bytes), and the name it's kept under                               |
| `images.ts`      | A library's images, newest first, each published as it's saved                                                   |
| `fonts.ts`       | A library's fonts: its faces and files, the stylesheet made from them, and the app's own                         |
| `preview.ts`     | A library's preview files, replaced whole, each under a name of its own                                          |
| `drafting.ts`    | A revision for each of the sdk's `DRAFTED_KINDS`, a stale save refused, a snapshot restored                      |
| `moduleStore.ts` | `moduleStore(storage, store, name, access)`, a module's store, made for a request                                |
| `history.ts`     | Snapshots of a library's drafts, look and layouts, newest first, the newest 50 kept                              |

- A new library's id must be a folder's name, never one the server keeps, and not one that's taken or in the trash.
- Sharing is kept in the library's folder, so it goes to the trash and back with it. A webview's is its library's.
- `moduleStore` never lists the libraries (that's `sharing`'s), and can't name another module's folders. It saves a
  library's drafts through the same revisions and queue. `sameRequestStore` is another module's store for the same
  request, for a service.
