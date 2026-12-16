# kit/src

`index.ts` is the entry: `storiesKit`, made of the rest.

| File         | What it holds                                                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `sources.ts` | `storySource`, what a story shows (`story.title`, `story.ago`, `story.isSaved`, …), and `actionsSource`, what a reader can do with it (`actions.open`, `actions.toggleSave`), each through the app's context |
| `blocks/`    | The kit's own blocks: `Quote`, a quote and who said it, its `words` renamed from `text`                                                                                                                      |
| `paywall.ts` | The kit's guard: `actions.open` on a premium story goes ahead only for a subscriber; every other tap goes ahead                                                                                              |
| `timeAgo.ts` | `timeAgo(iso)`: when a story was published, as `12m ago`, `3h ago` or `2d ago`                                                                                                                               |
| `studio.ts`  | The kit's studio entry, what a studio edits the widgets with: `defineApp({ id, name, kit, samples, widgets })` (`@curlytail/builds/app`), built by the feed into its install                                 |
| `samples.ts` | Made-up stories, one of each type, and a video that no widget matches, on purpose                                                                                                                            |
| `widgets/`   | The widgets, as JSON, listed in order                                                                                                                                                                        |
| `types/`     | A story, and the context an app gives the kit                                                                                                                                                                |
