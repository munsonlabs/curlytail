# example-bridge

The example app's bridge: what its native side gives a page, tells it as things change, and is asked of it.

| Entry | What it is                                                                                        |
| ----- | ------------------------------------------------------------------------------------------------- |
| `.`   | `startBridge()`, a pretend one for a test or a desk (`developmentBridge`), and the bridge's types |

- `startBridge()` is the page's bridge, put on the page as `window.exampleBridge` (`putOnPage`).
- `developmentBridge` is a bridge on a pretend native side, for a page with none: a test, or the admin's Editor page.
- `followsAll` asks whether every term given is followed.
- The types are a story, an edition, a feed's page, a message, an update and the bridge.

## Changing it

- It's the app's, not Curlytail's, and names neither. The kit reads it as its widgets' context, as it is.
- **The page asks** the native side with a message (`BridgeMessage`). Two ask for an answer: whether a reader may view
  a locked story, and an embed's address rewritten.
- **The native side tells** the page what's changed with an update (`AppUpdate`). The bridge keeps each, reactively,
  and says it to whoever listens (`on`).
- **The feed comes a page at a time.** `loadMore()` asks for the next, once at a time and never past the last. A page
  that couldn't be read leaves the stories and `more` as they were, and `stalled` says so till the page asks again.
- On a phone, the native side puts `window.exampleNative` on the page before it loads. In a browser a pretend one
  stands in (`mockNative`), reading the feed's pages from `/samples/`, or in a development build `?live_domain=`.
- `window.exampleBridge` is the bridge as this page has it, for the page's other scripts. What they ask of it goes
  straight to the native side, past anything the page puts around it.
