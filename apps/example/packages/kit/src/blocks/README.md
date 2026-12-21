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
| `index.ts`            | `kickerBlock`, `storyBlocks`, `dfpSlotBlock` and `sectionLabelBlock`                                          |

**`Kicker.vue`** shows a story's section in the eyebrow colour. The kit's `kicker-*` tokens size and case it: the
timeline's is a plain small line, and the serif look's is in capitals. `Live` is a badge in the alert colour, and an
opinion's writer is in italics.

**`StoryBanner.vue`** draws nothing, with no height, when a story has neither a promo line nor a kicker.

**`StoryLinks.vue`** numbers its list or not. A row raises `open` with its story.

**`StoryFooter.vue`** shows a padlock for subscribers, the story's byline, date, section and read time, then share and
save, which raise `share` and `save`. Its `actions` slot takes up to two buttons of the widget's own.

**`StoryFeed.vue`** reads the feed as the page reads its own (`../feedReader.ts`). Each story is drawn by the library's
widget for it.

**`DfpSlot.vue`** never loads an ad script. It asks the app's ad service (`ads`, bound to `advert.ads`) once it's near
the screen, and keeps the ad's height. With no ad service (the studio, a test, ads off), it shows what it would hold.

**`index.ts`.** `sectionLabelBlock` is `SectionLabel`, the kit's first kicker. It has its text alone, and is drawn by
Kicker's component.

A tap on a footer button, a related row or a sponsor stops there, so the card around it doesn't open the story too.

## Retiring a block

`SectionLabel` is `retired: 'Kicker'`. A widget published with it still draws, so no release out there breaks. But a
studio offers only Kicker for anything new. It warns on each node still using it (`validateDefinition`), and lists where
(`retiredUses`), naming Kicker as what replaces it. Its type is never reused: a block retired is kept for as long as
anything published might use it.
