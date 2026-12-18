# harbour-kit

The Harbour Herald's Curlytail kit, on the app's own bridge: what its widgets read, run and draw with, its widgets and
front page layout as JSON, sample stories, its studio entry and its story page's parts.

| Entry          | What it is                                                                                                                                                                                                                                                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`            | `harbourKit` (its `story` and `actions` sources and the bridge as `app`, core's Icon, IconButton, Video, Iframe and Html and its own `Kicker` and the retired `SectionLabel`, the Herald's light and dark look, its `paywall` guard and `track`), `widgets` (and the `media-frame` component), `layouts` (`frontLayout`) and `samples` |
| `./studio`     | The studio entry, what a studio edits the Herald's libraries with: `defineApp` with the kit, its samples, widgets and front page layout, the development bridge as its context, and its one webview, the story page                                                                                                                    |
| `./story-page` | The story page's parts: `storyPageWidgets`, and `storyPageParts`, what the page draws by name                                                                                                                                                                                                                                          |

The kit is where Curlytail meets what the app already had. A widget's context is the app's bridge (`harbour-bridge`),
just as it is: the sources read a story the way the app has it (`kind`, `headline`, `locked`), a tap opens or saves
through the bridge, the guard asks the bridge whether the reader subscribes, and every view and tap goes to the app's
own analytics through it. Nothing in the app changes to fit Curlytail; the kit fits the app.

The front page's `curlytail()` plugin builds `./studio` into its install, where a studio loads it from.

`npx vp test` checks each widget and the layout against the kit, a widget for each kind of story, a tap through the
bridge and the guard, what's tracked, a video and a webcam in the media frame, a notice cleaned, the tides fetched,
the retired block still drawing and warned of, and the studio entry.
