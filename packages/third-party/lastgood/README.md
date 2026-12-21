<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Lastgood">

# @munsonlabs/lastgood

</div>

Answers a request through a cache at the edge, so readers keep what they read when the origin can't answer. An answer
that never changes is served from the cache once it's there. Any other is asked for fresh every time, and its last good
answer is kept, to be served only when asking fails.

```ts
import { throughCache } from '@munsonlabs/lastgood'

export default {
  fetch: (request, env, ctx) => throughCache(request, () => origin(request, env), caches.default, { waitUntil: (keeping) => ctx.waitUntil(keeping) }),
}
```

| Export                                                         | What it is                                                  |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| `throughCache(request, answer, cache, { waitUntil, keptFor })` | A `GET` answered through `cache`, the last good answer kept |
| `ResponseCache`, `ThroughCacheOptions`                         | The cache it's given, and its options                       |

**`throughCache`** answers a `GET` like this:

- A copy in the cache that says it never changes (`Cache-Control: immutable`) is answered at once. The origin is never
  asked.
- Otherwise `answer()` is asked. A good answer (a 200 that doesn't say `no-store`) is kept. One that can change is kept
  for `keptFor` seconds (a week), whatever it told browsers.
- When `answer()` throws or answers 5xx, the last good answer is served instead, with `Cache-Control: no-cache` and
  `X-Served-From: kept: the origin could not answer`. With none kept, the failure is answered as it was.
- A 404, or any other answer that isn't a good one, is never kept, and never answered in place of one.

Anything but a `GET` is passed to `answer()` as it is. `waitUntil(keeping)` lets a Worker finish keeping a copy after it
answers.

**`ResponseCache`** is anything with `match` and `put` that keeps a response by its request, such as the Cache API.

It knows nothing of where it runs: the cache is given, and Node, a Worker or a browser gives `Request` and `Response`.

`src/` holds `throughCache.ts` (the one function), `keptCopy.ts` (a copy kept, and one served when the origin fails) and
`types.ts`.
