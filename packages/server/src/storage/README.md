# server/src/storage

What every Storage shares, whatever keeps it. `keys.ts` checks a key: names joined by `/`, none empty, `.` or `..`, so
no key reaches outside the folder it's read in; each Storage checks every key it's given, and a bad one throws.
`folder.ts` is storage seen from inside a folder of another: `within(storage, folder)` puts every key under `folder/`
and answers `list` with keys as seen from inside, and `inFolder(storage, name)` is a studio's own folder of shared storage,
`studios/<name>/`, or the storage as it is when there's no name.

| File        | What it is                                                                         |
| ----------- | ---------------------------------------------------------------------------------- |
| `keys.ts`   | `checkedKey`, a key or a throw; `keysUnder`, the prefix every key in a folder has  |
| `folder.ts` | `within`, storage inside a folder of another; `inFolder`, a studio's folder of one |
