# example-kit

The example app's Curlytail kit, on the app's own bridge. It holds what the widgets read, run and draw with, and the
widgets, components and layouts as JSON. It also holds sample stories of every kind, editions, the studio entry and the
story page's kit.

| Entry          | What it is                                                     |
| -------------- | -------------------------------------------------------------- |
| `.`            | `exampleKit`, `widgets`, `layouts`, `samples` and `editions`   |
| `./studio`     | The studio entry: what a studio edits the app's libraries with |
| `./story-page` | The story page's kit: `withStoryPage(kit)`                     |

**`.`** has:

- `exampleKit`, made of:
  - its sources (`kitSources`): a story, what's done with it, the reader and the app, and a source for each kind of
    story;
  - its blocks: core's Icon, IconButton, Video, Iframe, Html and Search, its own `Kicker`, the retired `SectionLabel`,
    `DfpSlot`, and the story card's blocks;
  - its tokens, a feed's reader, the timeline's light and dark look, and a serif one to switch to;
  - its `paywall` guard and its `track`;
- `widgets`, with the library's components: `story-card`, `story-band`, `edition-card` and `media-frame`;
- `layouts`: `timelineLayout` and `frontLayout`;
- `samples` and `editions`.

**`./studio`** is `defineApp` with the kit, its samples, widgets and layouts. Its context is the development bridge with
the samples and editions. Its one webview is the story page.

**`./story-page`** is `withStoryPage(kit)`: the kit with the page's own source and spot. It also gives the page's
widgets, its related stories' layout, the parts its page draws by name, and its samples.

The kit is where Curlytail meets what the app already has. A widget's context is the app's bridge (`example-bridge`),
just as it is.

- The sources read a story the way the app has it (`kind`, `headline`, `locked`).
- A tap opens or saves through the bridge.
- The guard asks the bridge whether the reader subscribes.
- Every view and tap goes through the bridge to the app's own analytics.

Nothing in the app changes to fit Curlytail. The kit fits the app. Curlytail's half is drawing JSON with it: the widgets
and layouts are data, edited and published without a release of the app.

The feed's `curlytail()` plugin builds `./studio` into its install, where a studio loads it from.

`npx vp test` checks:

- each widget and layout against the kit, a widget for each kind of story, and a sample for each widget;
- every source and block;
- a tap through the bridge and the guard: a locked story's paywall, and the app asked about one with no page;
- what's tracked;
- a feed read with its addresses whole;
- an ad slot asking the app's ad service once it's seen;
- a notice cleaned, and the tides fetched;
- the retired block still drawing, and warned of;
- the story page's parts, and the studio entry;
- that `src/supports/` still says what each kit can draw.
