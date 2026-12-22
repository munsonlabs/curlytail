# core/src/blocks/builtin

The blocks every kit has, one SFC each. Each block and its props, for a user:
[Blocks](https://curlytail-docs.pages.dev/core/concepts/blocks#the-built-ins).

| File                                      | What it is                                                                               |
| ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| `index.ts`                                | `builtinBlocks`, each spec with its component; nothing else lists them                   |
| `shared.ts`                               | `blockProps`, and what blocks read their props through, `safeAddress` among them         |
| `Stack.vue`, `Box.vue`, `Grid.vue`        | Holders laid out in a row, a column or a grid                                            |
| `Card.vue`                                | A body, and a `header`, `media` and `footer` by slot                                     |
| `Carousel.vue`                            | A row that scrolls sideways, with `CarouselArrows.vue` and `CarouselDots.vue`            |
| `carousel.ts`, `useCarousel.ts`           | What draws round the row and which slide it's at, then that read as it scrolls           |
| `Repeat.vue`                              | Its children once per item of a bound list                                               |
| `Text.vue`, `sanitizeHtml.ts`             | Words, and `sanitizeHtml` for those with `html`                                          |
| `Time.vue`, `formatTime.ts`               | A date, formatted with no Vue                                                            |
| `Image.vue`, `Avatar.vue`                 | Pictures, from http or https alone                                                       |
| `Badge.vue`, `Rating.vue`, `Progress.vue` | Words in a tone, stars and a bar                                                         |
| `Button.vue`, `Link.vue`                  | A control, and a link to a safe address                                                  |
| `Spacer.vue`, `Divider.vue`               | Spacing                                                                                  |
| `NestedWidget.vue`                        | The Widget block, `NestedWidget`: another of the library's widgets drawn inside this one |

## Changing it

- A prop takes a binding only when its spec says what it `accepts`. A Repeat's `items` accepts only a list, so it's
  always bound, and anything but a list draws nothing.
- `safeAddress` keeps a widget's JSON from linking to anything that runs code. A Text's `html` is cleaned by DOMPurify
  (`../purify.ts`), keeping only a link's `href` on a safe scheme. Until DOMPurify is in, markup draws as its text.
- A Repeat inside a Grid or a Carousel is `display: contents`, so a list of cards lays out as the cards would.
- `carousel.ts` and `formatTime.ts` have no Vue. The Carousel's arrows and dots only ask for a scroll, and the node's
  marks go on the whole carousel.
- A Button's icons are `@curlytail/core/icon`'s, so a kit without them pays nothing: its buttons draw words alone.
- An Image waits to be measured before it's drawn, so only the size that fits is ever loaded.
- The Widget block is handed `<Widget>` by `../../render/nesting.ts`, as importing it would be a cycle. It draws nothing
  with no library around it, or for a widget it would draw inside itself.
