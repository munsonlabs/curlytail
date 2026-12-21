# bridge/src

`index.ts` is the entry.

| File           | What it holds                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| `start.ts`     | `startBridge({ page, open })`: the page's bridge, on the native side or a pretend one                         |
| `onPage.ts`    | `putOnPage(bridge, page)`: the bridge put on the page as `window.exampleBridge`, for the page's other scripts |
| `native.ts`    | `nativeBridge(native)`: the bridge on a native side, its state, actions, updates and events                   |
| `store.ts`     | `stateOf(native)`: what the bridge holds to begin with, from what the native side gave the page               |
| `incoming.ts`  | `applyUpdate(bridge, update)`: an update from the native side, held                                           |
| `events.ts`    | `createEvents()`: `on` an update's type (or `ready`), answering what stops listening, and `emit`              |
| `following.ts` | `withTerms`, `withoutTerms` and `followsAll`: what's followed, by taxonomy, changed and asked about           |
| `actions.ts`   | `bridgeActions(bridge, send, emit)`: what the page asks of the native side, each a message sent through it    |
| `development/` | The native side's stand-in in a browser: a pretend one, its panel, and the settings it reads from the address |
| `types/`       | A story, an edition, the messages and updates, the bridge, and the native side                                |

**`start.ts`** uses the native side's bridge when the page has one (`window.exampleNative`). Otherwise it sets up a
pretend native side from the address. Either way, it puts the bridge on the page.

**`actions.ts`.**

- A save shows as saved at once. `mayView` asks whether a reader may view a locked story.
- `loadMore` asks once at a time and never past the last. It shows as loading until the native side's next `stories`
  update.
- An edition opens at its partition, past its contents when it says so.
- `rewriteAddress` gives an embed's address as the native side would load it.
- A carousel moving reports its regions on every frame, so only the last of a burst is sent.
