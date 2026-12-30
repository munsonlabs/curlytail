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
| `clips/`        | The clips' kit, `./clips`                                                                            |
| `supports/`     | What each kit can draw, written down                                                                 |
| `types/`        | `.vue` imports read as blocks                                                                        |

## Changing it

- **`paywall.ts`.** A reader who doesn't subscribe may save, share and follow a locked story, but not have it. A locked
  story the app opens on a screen of its own stays shut, and one with none asks the app (`mayView`), which shows its paywall.
- A tap on another story is guarded by that story's lock. `track.ts` says whether the guard stopped a tap, and sends a
  paywall hit when it did.
- **`tokens.ts`** covers what the widgets colour or size that Curlytail has no name for. Their defaults are the
  timeline look's.
- **`themes.ts`.** The timeline's look is the default: a sans-serif on rounded cards, light and dark. `serifTheme` is
  paper and ink with serif headlines, picked in the studio's Theme panel.
- **`layouts.ts`.** Both layouts give a subscriber something first: the timeline the day's edition, the front page the
  opinion. `timelineLayout` holds when the app shows a timeline (`app.view`).
- **`samples.ts`** has the timeline's opening stories first, then enough of every kind for several pages, the edge
  cases among them. A feed's and live updates' JSON are carried in their own `data:` address.
