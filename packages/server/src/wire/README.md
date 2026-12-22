# server/src/wire

What goes over the wire kept lean, with web standards alone (`Request`, `Response`, streams), so it runs wherever
`fetch` does: Node, a Worker, a browser. It knows nothing of what's asked or answered. The handler reads a body with
`bodyWithin`, and `../node/published.ts` tags and gzips what's published.

| File            | What it is                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `bodyWithin.ts` | `bodyWithin(request, maxBytes)`: the request with its body read, or `undefined` when it's over the limit |
| `withETag.ts`   | `withETag(request, response)`: the answer with a weak `ETag`, or a 304 when the request already has it   |
| `gzipped.ts`    | `gzipped(request, response)`: the answer gzipped, when it's text and gzip is accepted                    |

**`bodyWithin`** gives the request again with its body read as it was sent. A request with no body is answered as it
is. A limit that isn't a number of bytes is a programmer's mistake, which `createHandler` throws for.

- A body is over the limit when its `Content-Length` says so (then it isn't read at all), or else when it's counted
  past the limit as it arrives (then it's read no further).
- The rest of a body over the limit is left unread rather than cancelled: when Node cancels a request's stream it drops
  the socket, and the answer saying why goes with it.

**`withETag`** tags a 200 answer to a `GET` or `HEAD` by a hash of its bytes, unless it has a tag already. When the
request's `If-None-Match` names the tag, the answer is a 304 with no body. The tag is weak, so it still matches once the
answer is compressed.

**`gzipped`** compresses a text answer (`text/*`, JSON, JavaScript, XML or SVG) of at least 1024 bytes when the
request's `Accept-Encoding` takes gzip. It adds `Vary: Accept-Encoding` either way, and leaves an answer that's already
encoded alone.

Tag before compressing: the tag is of the bytes as they are, and a 304 has nothing to compress.
