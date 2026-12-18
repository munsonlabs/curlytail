# harbour-curlytail

The Harbour Herald front page's Curlytail style, as a Vue plugin the app uses.

| Entry | What it is                                                                                                                                                                                                          |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `heraldCurlytail`, the plugin (`app.use(heraldCurlytail, { bridge, install })`), making the app's `StoryContainer` and `WidgetContainer` draw its stories with a published library; the two components on their own |

The front page was there before Curlytail, with its own bridge and its own list of stories: `<StoryContainer
:stories>` in its template. Using this plugin makes `StoryContainer` and `WidgetContainer` Curlytail's, and nothing
else in the app changes; using another puts the app's own back. So drawing with Curlytail is something the app
switches to, and away from, as it would any change of look.

It reads the install beside the page (`install`, `front/curlytail/` from `front.html`, where the app's `curlytail()`
plugin builds it) for the studio its libraries are published from and the version installed, then the library the
bridge names as its publication (`herald` when it names none) from that studio, live (`useInstalledLibrary`,
`@curlytail/releases/channels`). On a page opened with `?preview`, as a studio's phone opens it, `?library=` and
`?channel=preview` try another library or Preview.

The widgets' context is the bridge itself, so a tap opens or saves through the app, and the kit's guard and analytics
read it. A story is drawn once it's within a screen or so of being seen, holding a card's height until then; one the
library has no widget for draws nothing.

`npx vp test` draws the stories from a studio answered in memory.
