# stories-kit

A small Curlytail kit for news stories: what the stories example's widgets can read, run and draw with, its widgets and
home layout as JSON, sample stories, its studio entry, and its story page's kit.

| Entry          | What it is                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`            | `storiesKit` (its `story` and `actions` sources and the app's context as `app`, core's Icon block and its own `SectionTag` and `Quote`, Lucide's icons and one of its own, light and dark themes, and its `paywall` guard), `createContext`, what a page gives its widgets with stand-ins for what it leaves out, `widgets`, `layouts` (`homeLayout`), `samples`, and the types of a story and of the context |
| `./studio`     | The studio entry, what a studio edits a library with: `defineApp` with the kit, its samples, widgets, home layout and context, and its one webview, the story page                                                                                                                                                                                                                                            |
| `./story-page` | The story page's kit: `withStoryPage(kit)`, the stories kit with the page's own source and spot, the page's widgets, its related stories' layout, the parts its page draws by name and its samples                                                                                                                                                                                                            |

The kit is the app's half of the line: what a story is, what a reader can do and who may, all in the app's own code.
Curlytail's half is drawing JSON with it: the widgets and layouts are data, edited and published without a release of
the app. The feed's `curlytail()` plugin builds `./studio` into its install, where a studio loads it from.

`npx vp test` checks each widget and layout against the kit, each sample finds the widget it should, a tap goes through
the guard, the story page's parts draw with its kit, and `src/supports/` still says what each kit can draw.
