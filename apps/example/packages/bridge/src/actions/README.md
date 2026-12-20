# bridge/src/actions

What the page asks of the native side, each a message (`BridgeMessage`) sent through it. `index.ts` puts them together
as `bridgeActions(bridge, send, emit)`.

| File           | What it asks                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `articles.ts`  | Open a story, save it (shown saved at once), mark it read, share it, add it to a calendar, and `mayView`, whether a reader may view a locked one |
| `feed.ts`      | `loadMore`, the feed's next page, once at a time and never past the last, shown as loading until the native side's next `stories` update         |
| `media.ts`     | Play a story's audio in the native player, or pause it; show photos in the native gallery                                                        |
| `following.ts` | Follow or unfollow terms, shown at once                                                                                                          |
| `editions.ts`  | Open an edition (at its partition, past its contents when it says), download it, stop a download, remove it                                      |
| `analytics.ts` | Track an event, write to the native log                                                                                                          |
| `links.ts`     | Open a link out of the page; `rewriteAddress`, an embed's address as the native side would load it                                               |
| `ui.ts`        | Show a toast; the regions the native side takes touches within, only the last of a burst                                                         |
| `lifecycle.ts` | Say the page is drawn and can be shown, once                                                                                                     |
| `send.ts`      | `Send`, what each sends with                                                                                                                     |
