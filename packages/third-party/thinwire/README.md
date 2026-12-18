<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Thinwire">

# @munsonlabs/thinwire

</div>

What goes over the wire kept lean, with web standards alone (`Request`, `Response`, streams), so it runs wherever
`fetch` does: Node, a Worker, a browser. It knows nothing of what's asked or answered.

```ts
import { bodyWithin, gzipped, withETag } from '@munsonlabs/thinwire'

const read = await bodyWithin(request, 10 * 1024 * 1024)
if (!read) return new Response('That’s over 10 MB, the most taken here.', { status: 413 })
const answer = await gzipped(read, await withETag(read, await origin(read)))
```

| Export                          | Does                                                                                                                                                                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bodyWithin(request, maxBytes)` | The request again with its body read, as it was sent, or `undefined` when that body is over `maxBytes`: over by its `Content-Length`, read not at all, else counted as it arrives and read no further than the limit. A request with no body is answered as it is. |

The rest of a body over the limit is left unread rather than cancelled: Node, cancelling a request's stream, drops its
socket, and the answer saying why goes with it. A limit that isn't a number of bytes is a programmer's mistake, and
throws. `src/` is `bodyWithin.ts`, `withETag.ts` and `gzipped.ts`, one an export each. Tag before compressing: the
tag is of the bytes as they are, and a 304 has nothing to compress.
