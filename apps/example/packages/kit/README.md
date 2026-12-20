# example-kit

The example app's Curlytail kit, on the app's own bridge: what its widgets read, run and draw with, its widgets,
components and layouts as JSON, sample stories of every kind and editions, its studio entry and its story page's kit.

| Entry          | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`            | `exampleKit` (its sources, `kitSources`: a story, what's done with it, the reader and the app, and a source for each kind of story; core's Icon, IconButton, Video, Iframe, Html and Search, its own `Kicker`, the retired `SectionLabel`, `DfpSlot` and the story card's blocks; its tokens, a feed's reader, the timeline's light and dark look and a serif one to switch to, its `paywall` guard and `track`), `widgets` (and the library's components, `story-card`, `story-band`, `edition-card` and `media-frame`), `layouts` (`timelineLayout` and `frontLayout`), `samples` and `editions` |
| `./studio`     | The studio entry, what a studio edits the app's libraries with: `defineApp` with the kit, its samples, widgets and layouts, the development bridge with the samples and editions as its context, and its one webview, the story page                                                                                                                                                                                                                                                                                                                                                               |
| `./story-page` | The story page's kit: `withStoryPage(kit)`, the kit with the page's own source and spot, the page's widgets, its related stories' layout, the parts its page draws by name and its samples                                                                                                                                                                                                                                                                                                                                                                                                         |

The kit is where Curlytail meets what the app already has. A widget's context is the app's bridge (`example-bridge`),
just as it is: the sources read a story the way the app has it (`kind`, `headline`, `locked`), a tap opens or saves
through the bridge, the guard asks the bridge whether the reader subscribes, and every view and tap goes to the app's
own analytics through it. Nothing in the app changes to fit Curlytail; the kit fits the app. Curlytail's half is drawing
JSON with it: the widgets and layouts are data, edited and published without a release of the app.

The feed's `curlytail()` plugin builds `./studio` into its install, where a studio loads it from.

`npx vp test` checks each widget and layout against the kit, a widget for each kind of story and a sample for each
widget, every source and block, a tap through the bridge and the guard (a locked story's paywall, the app asked about
one with no page), what's tracked, a feed read with its addresses whole, an ad slot asking the app's ad service once
it's seen, a notice cleaned, the tides fetched, the retired block still drawing and warned of, the story page's parts,
the studio entry, and that `src/supports/` still says what each kit can draw.
