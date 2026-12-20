# bridge/src/development

The native side's stand-in, for a page in a browser, the studio and a test.

| File              | What it is                                                                                                                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mockNative.ts`   | `mockNative(options)`: a pretend native side keeping what it's told and updating the page as an app would: saves, reads, what's playing, what's followed, a calendar, downloads a twentieth at a time, and the feed's next page, read from where the last named it |
| `bridge.ts`       | `developmentBridge(options)`: the bridge on a pretend native side, opening and tracking whatever the page gives                                                                                                                                                    |
| `devtools.ts`     | `mountDevtools(native)`: a panel over the page for being a subscriber or not, told to the page as the native side would, and remembered                                                                                                                            |
| `remoteConfig.ts` | `readRemoteConfig(location)`: the first page of the address's live domain's feed and its editions, the publication, the view, the reader and whether the panel shows; `feedPageAt(address)`, a page of a feed, its `next` made whole                               |
| `storage.ts`      | `pageStorage`: the page's storage, read and written without throwing                                                                                                                                                                                               |
