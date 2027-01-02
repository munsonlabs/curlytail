# kit/src

`index.ts` is the entry: `exampleKit`, made of the rest. Each folder is one part of a kit, as the docs name them
([Kits and sources](https://curlytail-docs.pages.dev/core/concepts/kits-and-sources)).

| File or folder | What it holds                                                                               |
| -------------- | ------------------------------------------------------------------------------------------- |
| `index.ts`     | `exampleKit`: its sources, blocks, looks, tokens, feed reader and hooks                     |
| `sources/`     | What a widget reads and runs through the app's bridge, a source a file                      |
| `blocks/`      | The kit's own blocks: `Kicker`, the retired `SectionLabel`, and the story card's pieces     |
| `look/`        | How it looks: its themes (`themes.ts`) and its own tokens (`tokens.ts`)                     |
| `hooks/`       | Its two hooks: `guard`, what a locked story lets a reader do (`paywall.ts`), and `track.ts` |
| `feed/`        | Reading the app's feed: the `feed` reader, whole addresses, and whether a value is a story  |
| `widgets/`     | The widgets a new library starts with, as JSON, in order                                    |
| `components/`  | The library components the widgets share, as JSON                                           |
| `layouts.ts`   | `frontLayout`, the front page, and `timelineLayout`, the timeline                           |
| `samples.ts`   | Made-up stories of every kind, from a made-up waterfront city, and `editions`               |
| `webviews/`    | The two webviews' kits: `article/` (`./article`) and `clips/` (`./clips`)                   |
| `studio.ts`    | The studio entry, built by the example app into its install                                 |
| `supports/`    | What each kit can draw, written down by the tests                                           |
| `types/`       | `.vue` imports read as blocks                                                               |

## Changing it

- **A source a file.** Its fields are what the studio offers to bind, and what the AI reads, so each says what it is.
- **`layouts.ts`.** Both layouts give a subscriber something first: the timeline the day's edition, the front page the
  opinion. `timelineLayout` holds when the app shows a timeline (`app.view`).
- **`samples.ts`** has the timeline's opening stories first, then enough of every kind for several pages, the edge
  cases among them. A feed's and live updates' JSON are carried in their own `data:` address.
- **`webviews/`.** Each webview adds its own source and blocks to the app's kit (`defineWebview`), and its page and
  the studio entry share it.
