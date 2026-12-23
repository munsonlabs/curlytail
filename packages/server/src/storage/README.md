# server/src/storage

What every Storage shares, whatever keeps it, and `s3Storage`, the one that works on any host.

| File        | What it is                                                                         |
| ----------- | ---------------------------------------------------------------------------------- |
| `keys.ts`   | `checkedKey`, a key or a throw; `keysUnder`, the prefix every key in a folder has  |
| `folder.ts` | `within`, storage inside a folder of another; `inFolder`, a studio's folder of one |
| `s3.ts`     | `s3Storage`, the Storage in an S3 bucket at an endpoint, a key an object's         |
| `lease.ts`  | `leaseLock`, a Storage's `lock` over a bucket's conditional writes, R2's or S3's   |
| `memory.ts` | `memoryStorage`, a Storage in memory for tests, its `files` there to look at       |

**`keys.ts`.** A key is names joined by `/`, none of them empty, `.` or `..`, so no key reaches outside the folder it's
read in. Each Storage checks every key it's given, and a bad one throws.

**`folder.ts`.** `within(storage, folder)` puts every key under `folder/`, and answers `list` with keys as seen from
inside. `inFolder(storage, name)` is a studio's own folder of shared storage, `studios/<name>/`, or the storage as it is
when there's no name.

**`s3.ts`.** S3 is asked over `fetch`, each request signed (aws4fetch), within 30 seconds. A listing is read a page at a
time until S3 says there's no more. Its `lock` is a lease written with `If-None-Match` and `If-Match`: a provider that
ignores them can't keep two processes apart, so run one process per bucket there.

**`lease.ts`.** `lock(key)` takes a lease of `LEASE_MS` (a minute):

- it's taken only by a write on the version that was read, and let go only while it's still that lease;
- it's renewed while it's held, so a long change keeps it, and taken over once it's older;
- after a minute's wait, the lock is given up on with a 503 in a sentence (`waitForTurn`).

A folder's lock file (`../node/fileLock.ts`) shares these timings and `waitForTurn`.
