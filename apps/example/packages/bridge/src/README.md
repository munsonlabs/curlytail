# bridge/src

`index.ts` is the entry.

| File           | What it holds                                                                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `start.ts`     | `startBridge({ page, open })`: the native side's bridge when the page has one (`window.exampleNative`), else one on a pretend native side, set up from the address, put on the page |
| `onPage.ts`    | `putOnPage(bridge, page)`: the bridge put on the page as `window.exampleBridge`, for the page's other scripts                                                                       |
| `native.ts`    | `nativeBridge(native)`: the bridge on a native side, its state, actions, updates and events                                                                                         |
| `store.ts`     | `stateOf(native)`: what the bridge holds to begin with, from what the native side gave the page                                                                                     |
| `incoming.ts`  | `applyUpdate(bridge, update)`: an update from the native side, held                                                                                                                 |
| `events.ts`    | `createEvents()`: `on` an update's type (or `ready`), answering what stops listening, and `emit`                                                                                    |
| `following.ts` | `withTerms`, `withoutTerms` and `followsAll`: what's followed, by taxonomy, changed and asked about                                                                                 |
| `vue.ts`       | `bridgePlugin`, giving a Vue app its bridge, and `useBridge()`, a component's                                                                                                       |
| `actions/`     | What the page asks of the native side, a file for each kind                                                                                                                         |
| `development/` | The native side's stand-in in a browser: a pretend one, its panel, and the settings it reads from the address                                                                       |
| `types/`       | A story, an edition, the messages and updates, the bridge, and the native side                                                                                                      |
