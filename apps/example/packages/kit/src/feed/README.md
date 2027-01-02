# kit/src/feed

Reading the app's feed, as the sources, the `feed` reader and the studio entry each need it.

| File            | What it holds                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------- |
| `feedReader.ts` | `feedReader`, how a widget fetching a feed reads it, and `storiesFromFeed`                           |
| `addresses.ts`  | Each relative address in a feed made whole (`wholeAddresses`), and a link's to open (`wholeAddress`) |
| `isStory.ts`    | `isStory`, whether a value is one of the feed's stories                                              |
