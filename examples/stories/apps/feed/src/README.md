# feed/src

`main.ts` mounts `App.vue`, with `main.css`, the page's own body, light or dark as the device is, unless the scheme select picks one. `App.vue` makes a library loader for
`index.json` where `publishedBase.ts` says: `VITE_PUBLISHED`, a studio's `/published/stories/`, when the build's given
it, else the feed's own `published/`, which `publish.ts` writes, asks it as it mounts to load the widget each sample story needs (`loadFor`), and draws each
story with a `<Widget>` given what's loaded: it draws nothing until its widget is in. Why the index, or a widget, didn't load is said above the stories: a widget from a newer Curlytail is refused, never guessed at. A header button makes the reader a
subscriber, which the kit's guard asks before opening a premium story, and a select picks the scheme. `reader.ts` is
what the kit's sources and guard read from the app: the stories saved, whether the reader subscribes, and the story
opened. `types/` lets TypeScript read `.vue` imports.
