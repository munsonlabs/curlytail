# core/src/blocks/carousel

`@curlytail/core/carousel`: `carouselBlock`, a row of slides that scrolls sideways, for a kit whose widgets have one.
For a user: [Entries](https://curlytail-docs.pages.dev/core/features/entries#optional-blocks).

| File             | What it does                                                        |
| ---------------- | ------------------------------------------------------------------- |
| `index.ts`       | The entry: `carouselBlock`                                          |
| `Carousel.vue`   | The row, with `CarouselArrows.vue` and `CarouselDots.vue` round it  |
| `carousel.ts`    | What draws round the row, and which slide is nearest, with no Vue   |
| `useCarousel.ts` | Which slide the row is at, read as it scrolls, and scrolling to one |

## Changing it

- It's an entry of its own as few widgets have one, so a kit without it doesn't make every reader download it.
- Its arrows and dots only ask for a scroll, and the node's marks go on the whole carousel.
