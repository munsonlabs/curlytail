# stories-kit

A small Curlytail kit for news stories: what the stories example's widgets can read, run and draw with, its widgets as
JSON, and sample stories.

| Entry | What it is                                                                                                                                                                                                                                                                                                                |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `storiesKit` (its `story` and `actions` sources and the app's context as `app`, its `Quote` block, light and dark themes, and its `paywall` guard), `widgets`, the JSON the feed's library is published from, in order, `samples`, made-up stories to draw, and the types of a story and of the context the app gives it. |

The kit is the app's half of the line: what a story is, what a reader can do and who may, all in the app's own code.
Curlytail's half is drawing JSON with it: the widgets are data, edited and published without a release of the app.
`npx vp test` checks each widget validates against the kit, each sample finds the widget it should, and a tap goes
through the guard.
