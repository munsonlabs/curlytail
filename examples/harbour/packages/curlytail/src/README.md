# curlytail/src

`index.ts` is the entry: `heraldCurlytail`, providing the bridge and the library to its two components.

| File                  | What it is                                                                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `StoryContainer.vue`  | The list: the stories on the library's first layout whose `match` holds for the reader, else a column; while the page is tried (`?preview`, or a development build), why the library didn't load, and drift |
| `WidgetContainer.vue` | One story, its widget (the one its layout slot pins, else the first that matches) fetched once it's near the screen, drawn with the bridge as its context                                                   |
| `library.ts`          | `heraldLibrary(bridge, install)`: the publication's library, live, from the studio the install names, then its layouts                                                                                      |
| `style.ts`            | `useHeraldStyle()`, what the plugin provides its components, and `tryingIt()`                                                                                                                               |
| `types/`              | The plugin's options, and what it provides                                                                                                                                                                  |
