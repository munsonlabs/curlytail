# server/src/storage

What every Storage shares, whatever keeps it, and `s3Storage`, the one that works on any host: S3 asked over `fetch`,
each request signed (aws4fetch), a listing read a page at a time until S3 says there's no more. `keys.ts` checks a key:
names joined by `/`, none empty, `.` or `..`, so no key reaches outside the folder it's read in; each Storage checks
every key it's given, and a bad one throws. `folder.ts` is storage seen from inside a folder of another:
`within(storage, folder)` puts every key under `folder/` and answers `list` with keys as seen from inside, and
`inFolder(storage, name)` is a studio's own folder of shared storage, `studios/<name>/`, or the storage as it is when
there's no name.

| File        | What it is                                                                         |
| ----------- | ---------------------------------------------------------------------------------- |
| `keys.ts`   | `checkedKey`, a key or a throw; `keysUnder`, the prefix every key in a folder has  |
| `folder.ts` | `within`, storage inside a folder of another; `inFolder`, a studio's folder of one |
| `s3.ts`     | `s3Storage`, the Storage in an S3 bucket at an endpoint, a key an object's         |
