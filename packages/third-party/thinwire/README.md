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

| Export                                     | What it is                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `bodyWithin(request, maxBytes)`            | The request with its body read, or `undefined` when it's over `maxBytes` |
| `withETag(request, response)`              | The answer with a weak `ETag`, or a 304 when the request already has it  |
| `gzipped(request, response, { minBytes })` | The answer gzipped, when it's text and the request accepts gzip          |

**`bodyWithin`** gives the request again with its body read as it was sent. A request with no body is answered as it
is. A limit that isn't a number of bytes is a programmer's mistake, and throws.

- A body is over the limit when its `Content-Length` says so (then it isn't read at all), or else when it's counted
  past the limit as it arrives (then it's read no further).
- The rest of a body over the limit is left unread rather than cancelled: when Node cancels a request's stream it drops
  the socket, and the answer saying why goes with it.

**`withETag`** tags a 200 answer to a `GET` or `HEAD` by a hash of its bytes, unless it has a tag already. When the
request's `If-None-Match` names the tag, the answer is a 304 with no body. The tag is weak, so it still matches once the
answer is compressed.

**`gzipped`** compresses a text answer (`text/*`, JSON, JavaScript, XML or SVG) of at least `minBytes` (1024) when the
request's `Accept-Encoding` takes gzip. It adds `Vary: Accept-Encoding` either way, and leaves an answer that's already
encoded alone.

Tag before compressing: the tag is of the bytes as they are, and a 304 has nothing to compress.

`src/` is `bodyWithin.ts`, `withETag.ts` and `gzipped.ts`, one export each.
