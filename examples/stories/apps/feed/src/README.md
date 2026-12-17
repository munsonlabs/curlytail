# feed/src

`main.ts` mounts `App.vue`, with `main.css`, the page's own body, light or dark as the device is unless the scheme
select picks one.

| File            | What it is                                                                                                                                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `App.vue`       | The feed: Latest and Saved, Subscribe and the scheme; Latest laid out by the library's `home` layout (`<Layout>`, each story where its rules put it, a subscriber getting the band for subscribers), Saved and a library without one a column; why anything didn't load |
| `library.ts`    | `useFeedLibrary()`: `useInstalledLibrary` reading the `stories` library live from the studio the install's `app.json` names, then its layouts; drift heard as `curlytail:drift`; `libraryAsked()`, which library and channel a `?preview` page asks for                 |
| `install.ts`    | `INSTALL`, where the install is from the page; `storyPageAt(app.json, …)`, a story's page where the install has the story page; `tryingIt()`, a development build or `?preview`, the only pages that say drift                                                          |
| `reader.ts`     | `createReader(stories, open)`: the kit's context for the feed (`createContext`, opening a story through `open`), the tab, the stories it shows and how many are saved                                                                                                   |
| `LazyStory.vue` | A story, its widget fetched once it's a screen or so from being seen, filling its place in the layout; drawn its own way when no widget takes it (the video)                                                                                                            |
| `types/`        | `.vue` imports read as components                                                                                                                                                                                                                                       |
