# server/src/cache

Answers a request through a cache at the edge, so readers keep what they read when the origin can't answer. An answer
that never changes is served from the cache once it's there. Any other is asked for fresh every time, and its last good
answer is kept, to be served only when asking fails. `../cloudflare/` answers what's published through it.

| File              | What it is                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `throughCache.ts` | `throughCache(request, answer, cache, { waitUntil })`: a `GET` answered through it          |
| `keptCopy.ts`     | A copy kept, and one served when the origin fails                                           |
| `types.ts`        | `ResponseCache`, anything with `match` and `put` (the Cache API), and `ThroughCacheOptions` |

**`throughCache`** answers a `GET` like this:

- A copy in the cache that says it never changes (`Cache-Control: immutable`) is answered at once. The origin is never
  asked.
- Otherwise `answer()` is asked. A good answer (a 200 that doesn't say `no-store`) is kept. One that can change is kept
  for a week, whatever it told browsers.
- When `answer()` throws or answers 5xx, the last good answer is served instead, with `Cache-Control: no-cache` and
  `X-Served-From: kept: the origin could not answer`. With none kept, the failure is answered as it was.
- A 404, or any other answer that isn't a good one, is never kept, and never answered in place of one.

Anything but a `GET` is passed to `answer()` as it is. `waitUntil(keeping)` lets a Worker finish keeping a copy after it
answers.

It knows nothing of where it runs: the cache is given, and Node, a Worker or a browser gives `Request` and `Response`.
