# bridge/src

`index.ts` is the entry.

| File             | What it holds                                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `start.ts`       | `startBridge({ page, open })`: the native side's bridge when the page has one (`window.heraldNative`), else the development bridge with the stories of the address's `?live_domain=` (else `/samples/`)    |
| `native.ts`      | `nativeBridge(native)`: the publication, the reader and the stories as the native side gives them, each open, save and track sent back to it                                                               |
| `development.ts` | `developmentBridge({ publication, subscriber, stories, open, track })`: the same with no native side, `herald` and no subscriber unless told, saves kept on the page, opening and tracking what it's given |
| `types/`         | A story, the bridge, and the native side                                                                                                                                                                   |
