# kit/src/blocks

The kit's own blocks, `index.ts` defining each from its component and `spec`: the kit's `Kicker`, and the pieces
every story's card shares, code shipped with the app, so a fix reaches every library at once. A widget binds what they
show (`time.ago`, `labels.flashes`) and what their taps do (`on: { save, share, open }`), and a theme restyles them
through the kit's tokens (`../tokens.ts`).

| File                  | What it is                                                                                                                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Kicker.vue`          | `Kicker`, the line above a headline: its section in the eyebrow colour, sized and cased by the kit's `kicker-*` tokens (the timeline's plain small line, the serif look's capitals), `Live` a badge in the alert colour, an opinion's writer in italics     |
| `StoryBanner.vue`     | `StoryBanner`, the top of a story's card: its promo line, then a strip with its kicker; nothing, with no height, when it has neither                                                                                                                        |
| `StoryFlashes.vue`    | `StoryFlashes`, a story's flashes still showing as chips                                                                                                                                                                                                    |
| `StoryHeadline.vue`   | `StoryHeadline`, its headline, cleaned inline HTML, dimmed once read, cut to a number of lines                                                                                                                                                              |
| `StorySponsor.vue`    | `StorySponsor`, who paid for it, a button raising `open` when the sponsor has a link                                                                                                                                                                        |
| `StoryLinks.vue`      | `StoryLinks`, the stories under a story, a list under a heading, numbered or not, a row raising `open` with its story                                                                                                                                       |
| `StoryFooter.vue`     | `StoryFooter`, a padlock for subscribers, its byline, date, section and read time, then share and save, raising `share` and `save`; up to two buttons of the widget's own in its `actions` slot                                                             |
| `FooterLabels.vue`    | The footer's labels, part of it rather than a block                                                                                                                                                                                                         |
| `FooterActions.vue`   | The footer's buttons, part of it rather than a block                                                                                                                                                                                                        |
| `StoryFeed.vue`       | `StoryFeed`, another feed's stories at its `endpoint`, read as the page reads its own (`../feedReader.ts`), each drawn by the library's widget for it                                                                                                       |
| `DfpSlot.vue`         | `DfpSlot`, an ad slot (labelled Ad slot): it never loads an ad script, but asks the app's ad service (`ads`, bound to `advert.ads`) once it's near the screen, keeping the ad's height; with none (the studio, a test, ads off) it shows what it would hold |
| `adSizes.ts`          | An ad's sizes from words (`300x250, fluid`), those for a slot's width, the room to keep for them, and a label                                                                                                                                               |
| `useShownWhenSeen.ts` | Something shown once its element is near the screen, again when its service comes or goes                                                                                                                                                                   |
| `index.ts`            | `kickerBlock`, `storyBlocks`, `dfpSlotBlock`, and `sectionLabelBlock`: `SectionLabel`, the kit's first kicker, its text alone, drawn by Kicker's component                                                                                                  |

A tap on a footer button, a related row or a sponsor stops there, so the card around it doesn't open the story too.

## Retiring a block

`SectionLabel` is `retired: 'Kicker'`. A widget published with it still draws, so no release out there breaks, but a
studio offers only Kicker for anything new, warns on each node still using it (`validateDefinition`) and lists where
(`retiredUses`), naming Kicker as what replaces it. Its type is never reused: a block retired is kept for as long as
anything published might use it.
