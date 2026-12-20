# kit/src/story-page

The story page's kit, `example-kit/story-page`: a webview, a page the app opens whole for one story, drawn from parts
each library keeps and publishes. It's the example's kit with what only the page has, so its parts read a story and the
bridge as the feed's widgets do, and what can go on the page stays the page's.

| File         | What it holds                                                                                                                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.ts`   | `withStoryPage(kit)`, `kit` with the page's source and spot; `storyPageWidgets`, `storyPageLayouts`, `storyPageSamples` (the news and opinion, the stories with a page), and `storyPageParts`, what the page draws by name: a widget's id, or a layout |
| `source.ts`  | `pageSource`, `page.*`: whether the reader asked for larger text, and switching it, kept for the page's context, so every part of one page shares it and a new page starts afresh                                                                      |
| `spot.ts`    | `pageSpotBlock`, `PageSpot`: a region an editor fills, taking only text, images, buttons, links, badges, cards, stacks and icons                                                                                                                       |
| `layouts.ts` | `relatedLayout`, the related stories: the first across the page, then two a row on a tablet and three on a desktop, each drawn by the Related card                                                                                                     |
| `widgets/`   | The parts' widgets, as JSON                                                                                                                                                                                                                            |
