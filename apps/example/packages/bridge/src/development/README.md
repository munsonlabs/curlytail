# bridge/src/development

The native side's stand-in, for a page in a browser, the studio and a test.

| File              | What it is                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| `mockNative.ts`   | `mockNative(options)`: a pretend native side, updating the page as an app would                                 |
| `bridge.ts`       | `developmentBridge(options)`: the bridge on a pretend native side, opening and tracking whatever the page gives |
| `devtools.ts`     | `mountDevtools(native)`: a panel over the page for being a subscriber or not                                    |
| `remoteConfig.ts` | `readRemoteConfig(location)`, the settings read from the address, and `feedPageAt(address)`                     |
| `storage.ts`      | `pageStorage`: the page's storage, read and written without throwing                                            |

**`mockNative.ts`** keeps what it's told and updates the page as an app would. It handles saves, reads, what's playing,
what's followed and a calendar. Downloads go a twentieth at a time. The feed's next page is read from where the last
page named it.

**`devtools.ts`** tells the page the choice as the native side would, and remembers it.

**`remoteConfig.ts`.** `readRemoteConfig(location)` reads the first page of the feed at the address's live domain, and
its editions. It also reads the publication, the view, the reader, and whether the panel shows. `feedPageAt(address)`
reads a page of a feed, with its `next` made whole.

A built page reads only its own `/samples/`, whatever live domain its address names, so no link can put another site's
stories on it.
