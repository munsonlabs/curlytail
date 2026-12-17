<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Lastgood">

# @munsonlabs/lastgood

</div>

Answers a request through a cache at the edge, so readers keep what they read when the origin can't answer: an answer
that never changes is served from the cache once it's there; any other is asked for fresh every time, its last good
answer kept, and served only when asking fails.

```ts
import { throughCache } from '@munsonlabs/lastgood'

export default {
  fetch: (request, env, ctx) => throughCache(request, () => origin(request, env), caches.default, { waitUntil: (keeping) => ctx.waitUntil(keeping) }),
}
```

| Export                                                         | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `throughCache(request, answer, cache, { waitUntil, keptFor })` | A `GET` through `cache`. A copy there that says it never changes (`Cache-Control: immutable`) is answered at once, the origin never asked. Otherwise `answer()` is asked: a good answer (a 200 that doesn't say `no-store`) is kept, one that can change kept for `keptFor` seconds (a week) whatever it told browsers; when `answer()` throws or answers 5xx, the last good answer is served instead, `no-cache` and with `X-Served-From: kept…`, or, with none kept, the failure as it was. A 404 or any other answer that isn't a good one is never kept, nor answered in place of one. `undefined` when `answer()` has nothing for the request; anything but a `GET` is passed to `answer()` as it is. `waitUntil(keeping)` lets a Worker finish keeping a copy after it answers. |
| `ResponseCache`, `ThroughCacheOptions`                         | The cache it's given (`match`, `put`: the Cache API, or anything keeping a response by its request), and its options.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

It knows nothing of where it runs: the cache is given, and Node, a Worker or a browser's `Request` and `Response` do.

`src/` is `throughCache.ts`, the one function; `keptCopy.ts`, a copy kept and one served when the origin fails; and
`types.ts`.
