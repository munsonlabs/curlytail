# app/src

`main.ts` starts the app's bridge (`example-bridge`'s `startBridge`), with a story tapped opening through `open.ts`. Then
it mounts `App.vue` with it. `main.css` sets the page's text, light or dark as the device is, and no background, as an app
embedded in another draws on the page round it.

| File                | What it is                                                                       |
| ------------------- | -------------------------------------------------------------------------------- |
| `App.vue`           | The page: the timeline alone, with no header or branding of its own              |
| `Timeline.vue`      | The bridge's stories on the library's layout, loading more near the end          |
| `StoryWidget.vue`   | One story, drawn by its widget once it's near the screen                         |
| `StorySkeleton.vue` | A card's shape, pulsing, where a story is still to come                          |
| `moreStories.ts`    | `useMoreStories(bridge, canLoad)`: the next page asked for while the end is near |
| `near.ts`           | `watchNear(element, heard, margin)`: told as an element nears the screen         |
| `library.ts`        | `usePageLibrary(bridge)`: the library the bridge names, live                     |
| `open.ts`           | `openStory(story)`: what the native side does with a tap, in a browser           |
| `types/`            | `.vue` imports read as components                                                |

**`Timeline.vue`** lays the stories out on the library's first layout whose `match` holds for the reader, else in a
column. Skeletons stand in while the library and each next page come. It asks for the next page near the end, and says
how the stories ended. While the page is being tried, it notes the drift and the widgets skipped.

**`StoryWidget.vue`** draws its story with the widget its layout slot pins, else the first that matches. A widget
already in is drawn at once. Any other is fetched once the story is near the screen, behind a skeleton as tall as that
widget last drew. It's drawn with the bridge as its context, and a story no widget takes is drawn plainly.

**`moreStories.ts`** calls the bridge's `loadMore()` while the end of the timeline is near, a page at a time, until the
last. When a page comes back with nothing (the bridge's `stalled`), it waits for Try again.

**`near.ts`** is told as an element comes within a margin of the screen and as it leaves, through an
IntersectionObserver. On a page with none, it's told nothing.

**`library.ts`** reads the library the bridge names, live, from the studio the install names. `main.ts` starts reading
the install beside the bridge, so it isn't waited for after the stories. The timeline draws once the layouts, the
components and the first screen's widgets are in, and every other widget is loaded while the page is idle. It hears drift as `curlytail:drift`. `tryingIt()` says whether the page is being tried: in
development, or with `?preview`.

**`open.ts`** opens the article page installed beside this page (`webviewPageAt`), for the library and channel the page
draws (`installedSettings`), so a preview's tap stays on what it's trying.
