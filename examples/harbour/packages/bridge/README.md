# harbour-bridge

The Harbour Herald app's bridge, here before Curlytail: what its native side gives a page and asks of it.

| Entry | What it is                                                                                                                                                                                                                                           |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `startBridge()`, the page's bridge: the publication (which library it draws), whether the reader subscribes, the stories, what's saved, and opening, saving and tracking; `nativeBridge`, `developmentBridge`, and the types of a story and a bridge |

It's the app's, not Curlytail's: it names neither. The kit reads it as its widgets' context, and the front page's
Curlytail style hands it to them, so Curlytail fits around what the app already had rather than the other way round.

On a phone the native side puts `window.heraldNative` on the page before it loads: the bridge reads it and sends it
each open, save and track. In a browser there's none, so the development bridge stands in, reading the stories of the
address's `?live_domain=` (`/samples/`, the front page's own) as the native side would fetch them, and
`?publication=` and `?subscriber` for who's reading.

`npm test` checks both.
