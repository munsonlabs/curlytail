# kit/src

`index.ts` is the entry: `exampleKit`, made of the rest.

| File            | What it holds                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------- |
| `sources/`      | `kitSources`, what a widget reads and runs through the bridge, a source a file                       |
| `paywall.ts`    | The kit's guard: what a reader who doesn't subscribe may do with a locked story                      |
| `track.ts`      | The kit's `track`: a story seen and a tap, sent to the app's analytics                               |
| `tokens.ts`     | `kitTokens`, the kit's own tokens, for what Curlytail has no name for                                |
| `feedReader.ts` | `feedReader`, how a widget fetching a feed reads it, and `storiesFromFeed`                           |
| `isStory.ts`    | `isStory`, whether a value is one of the feed's stories                                              |
| `addresses.ts`  | Each relative address in a feed made whole (`wholeAddresses`), and a link's to open (`wholeAddress`) |
| `themes.ts`     | The kit's looks: the timeline's, its default, and a serif one to switch to                           |
| `blocks/`       | The kit's own blocks: `Kicker`, the retired `SectionLabel`, and the story card's pieces              |
| `widgets/`      | The widgets, as JSON, listed in order                                                                |
| `components/`   | The library components the widgets share, as JSON                                                    |
| `layouts.ts`    | `frontLayout`, the front page, and `timelineLayout`, the timeline                                    |
| `samples.ts`    | Made-up stories of every kind, from a made-up waterfront city, and `editions`                        |
| `studio.ts`     | The kit's studio entry, built by the example app into its install                                    |
| `story-page/`   | The story page's kit, `./story-page`                                                                 |
| `supports/`     | What each kit can draw, written down                                                                 |
| `types/`        | `.vue` imports read as blocks                                                                        |

**`sources/`** has a source a file: `story`, `app`, `time`, `labels`, `topic`, `group`, `edition`, `podcast`,
`advert`, `embed`, `search` and more.

**`paywall.ts`.** A reader who doesn't subscribe may save, share and follow a locked story, but not have it. A locked
story with a page of its own stays shut. One with none asks the app (`mayView`), which shows its paywall. A tap on
another story is guarded by that story's lock.

**`track.ts`** sends a story seen and a tap to the app's analytics, through the bridge. A tap says whether the guard
stopped it. When it did, a paywall hit is sent too.

**`tokens.ts`** covers what the widgets colour or size: a card's inset, a thumbnail, the banner, chips, the footer, a
band, a follow button and a kicker. Their defaults are the timeline look's.

**`feedReader.ts`.** A widget uses `feedReader` with `"reader": "feed"`. `storiesFromFeed` gives a feed's stories as
the page has its own.

**`themes.ts`.**

- `timelineTheme` and `timelineDarkTheme` are the kit's default look, the timeline's. It has a sans-serif, a blue
  accent, rounded cards on a soft shadow and a hairline, a dark navy strip, and red flash chips.
- `serifTheme` and `serifDarkTheme` are a serif look to switch to. It has paper and ink, a sea teal, serif headlines,
  and cards with a hairline border rather than a shadow.

**`blocks/`.** The story card's pieces are its banner, flashes, headline, sponsor, links, footer and feed.

**`layouts.ts`.**

- `frontLayout` is the front page on 12 columns. A story with a picture leads, with live coverage and an opinion beside
  it, then three stories a row. A subscriber gets the opinion first.
- `timelineLayout` is for the page the app shows as a timeline (`app.view`). It has the search, a lead, the day's
  edition, live coverage and a catch-up strip. Then comes a main column, with the shorter stories beside it. A
  subscriber gets the edition first.

**`samples.ts`** has a timeline's own set and more of every kind, enough for several pages of the feed, with the
timeline's opening stories first. It has the edge cases too. Each widget draws on the story the timeline's does. A
feed's and live updates' JSON are carried in their own `data:` address. `editions` are the app's editions.

**`studio.ts`** is `defineApp({ id, name, kit, samples, widgets, layouts, context, sampleKey, webviews })`
(`@curlytail/builds/app`). Its context is a development bridge, put on the studio's page as the app's is on its own.
