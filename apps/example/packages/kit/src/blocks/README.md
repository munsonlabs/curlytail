# kit/src/blocks

The kit's own blocks: the kit's `Kicker`, and the pieces every story's card shares. `index.ts` defines each from its
component and `spec`. They're code shipped with the app, so a fix reaches every library at once.

A widget binds what they show (`time.ago`, `labels.flashes`) and what their taps do (`on: { save, share, open }`). A
theme restyles them through the kit's tokens (`../tokens.ts`).

| File                  | What it is                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Kicker.vue`          | `Kicker`, the line above a headline                                                                           |
| `StoryBanner.vue`     | `StoryBanner`, the top of a story's card: its promo line, then a strip with its kicker                        |
| `StoryFlashes.vue`    | `StoryFlashes`, a story's flashes still showing as chips                                                      |
| `StoryHeadline.vue`   | `StoryHeadline`, its headline, cleaned inline HTML, dimmed once read, cut to a number of lines                |
| `StorySponsor.vue`    | `StorySponsor`, who paid for it, a button raising `open` when the sponsor has a link                          |
| `StoryLinks.vue`      | `StoryLinks`, the stories under a story, as a list under a heading                                            |
| `StoryFooter.vue`     | `StoryFooter`, a story's details, then share and save                                                         |
| `FooterLabels.vue`    | The footer's labels, part of it rather than a block                                                           |
| `FooterActions.vue`   | The footer's buttons, part of it rather than a block                                                          |
| `StoryFeed.vue`       | `StoryFeed`, another feed's stories at its `endpoint`                                                         |
| `AdSlot.vue`          | `AdSlot`, an ad slot the app's ad service fills (labelled Ad slot)                                            |
| `adSizes.ts`          | An ad's sizes from words (`300x250, fluid`), those for a slot's width, the room to keep for them, and a label |
| `useShownWhenSeen.ts` | Something shown once its element is near the screen, again when its service comes or goes                     |
| `index.ts`            | `kickerBlock`, `storyBlocks`, `adSlotBlock` and `sectionLabelBlock`                                           |

## Changing it

- A tap on a footer button, a related row or a sponsor stops there, so the card around it doesn't open the story too.
- **`StoryBanner.vue`** draws nothing, with no height, when a story has neither a promo line nor a kicker.
- **`AdSlot.vue`** never loads an ad script. It asks the app's ad service (`advert.ads`) once it's near the screen,
  and keeps the ad's height. With no ad service (the studio, a test, ads off), it shows what it would hold.
- **`StoryFeed.vue`** reads the feed as the page reads its own (`../feedReader.ts`).

### Retiring a block

`SectionLabel` is `retired: 'Kicker'`. A widget published with it still draws, so no release out there breaks. But a
studio offers only Kicker for anything new. It warns on each node still using it (`validateDefinition`), and lists where
(`retiredUses`), naming Kicker as what replaces it. Its type is never reused: a block retired is kept for as long as
anything published might use it.
