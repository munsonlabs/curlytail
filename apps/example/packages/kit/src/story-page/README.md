# kit/src/story-page

The story page's kit, `example-kit/story-page`. The story page is a webview: a page the app opens whole for one story,
drawn from parts each library keeps and publishes. Its kit is the example's kit with what only the page has. So its
parts read a story and the bridge as the timeline's widgets do, and what can go on the page stays the page's.

| File         | What it holds                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| `index.ts`   | `storyPageWebview`, the page's source and spot added to the app's kit, and its widgets, layouts, samples and parts |
| `source.ts`  | `pageSource`, `page.*`: whether the reader asked for larger text, and switching it                                 |
| `ai.ts`      | `storyPageAi`: its words for the AI, a guide, a widget to make for its related layout's slots and a change         |
| `spot.ts`    | `pageSpotBlock`, `PageSpot`: a region an editor fills                                                              |
| `layouts.ts` | `relatedLayout`, the related stories, each drawn by the Related card                                               |
| `widgets/`   | The parts' widgets, as JSON                                                                                        |

**`index.ts`** also gives `storyPageWidgets`, `storyPageLayouts`, `hasStoryPage` (a news story or an opinion opens on
the page) and `storyPageSamples`, the stories that do. `storyPageWebview` adds the page's source and spot to the app's
kit, and names what the page draws, each a widget's id or a layout.

**`source.ts`** keeps the larger text for the page's context. So every part of one page shares it, and a new page starts
afresh.

**`spot.ts`.** A `PageSpot` takes only text, images, buttons, links, badges, cards, stacks and icons.

**`layouts.ts`** puts the first related story across the page. Then it puts two a row on a tablet, and three on a
desktop.
