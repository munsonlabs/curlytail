# example-bridge

The example app's bridge: what its native side gives a page, tells it as things change, and is asked of it.

| Entry | What it is                                                                                                                                                                                                                                                                                                                                                                             |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `startBridge()`, the page's bridge, put on it as `window.exampleBridge` (`putOnPage`); `nativeBridge`, `developmentBridge`, `mockNative` (a pretend native side) and `mountDevtools` (its panel); `bridgePlugin` and `useBridge` for a Vue app; `withTerms`, `withoutTerms` and `followsAll`; and the types of a story, an edition, a feed's page, a message, an update and the bridge |

It's the app's, not Curlytail's: it names neither. The kit reads it as its widgets' context, as it is, so Curlytail fits
around what an app already has rather than the other way round.

Events go both ways. The page asks the native side to do something with a message (`BridgeMessage`): open, save, mark
read, share, add to a calendar, play, show a gallery, follow, open or download an edition, track, log, open a link, show
a toast, take touches in a region, load the feed's next page, and say the page is ready; two ask for an answer, whether
a reader may view a locked story and an embed's address rewritten. The native side tells the page what's changed with
an update (`AppUpdate`): the stories and whether the feed has more, what's saved and read, the reader, what's followed
and playing, the editions and each download's progress, and its strings. The bridge keeps each, reactively, and says it
to whoever listens (`on`).

The feed comes a page at a time: the bridge holds the stories so far and whether there's `more`, and `loadMore()` asks
for the next, once at a time (`loadingMore` while it comes) and never past the last; the native side's `stories` update
brings every story so far and whether there's more still. A page that couldn't be read leaves both as they were, for the
page to ask again.

On a phone the native side puts `window.exampleNative` on the page before it loads, and calls back what the page gives
its `listen`. In a browser there's none, so a pretend one stands in (`mockNative`), reading the first page of the feed at
the address's `?live_domain=` (`/samples/`, the feed's own), `feed.json`, and each next page its `next` names, relative
to it, as the page asks; and its `editions.json`. `?publication=` and `?subscriber` say who's reading, `?view=front` shows
the page as the front page's grid rather than a timeline, and `?devtools` puts up a panel that changes the reader as the
native side would.

The page's bridge is on the page as `window.exampleBridge`, for the page's other scripts. Whatever reads it there gets
the bridge as this page has it, and what it asks of it goes straight to the native side, past anything the page puts
around it.

`npx vp test` checks each.
