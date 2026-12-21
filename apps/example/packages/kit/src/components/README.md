# kit/src/components

Library components the widgets share, JSON like them and published with them. Change one, and every widget using it
changes with the next release. A widget uses one as a block whose type is its id
(`{ "type": "story-card", "props": { "footer": false }, "children": [...] }`). `index.ts` lists them as `components`.

| File                | What it is                                                                                                       | Props                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `story-card.json`   | The card a story's widget sits on, with its banner, slots and footer                                             | `footer`, `date`, `readTime`                                    |
| `story-band.json`   | A band with the story's headline around a strip of stories it's given                                            | None                                                            |
| `edition-card.json` | An edition: its cover, title, date and cost, Read, and its download, each action run on the `edition` it's given | `layout` (small left, large, cover only), and the edition's own |
| `media-frame.json`  | The card a webcam sits in, its media edge to edge over its kicker and headline                                   | `section`, `headline`                                           |

**`story-card.json`** has its banner (`StoryBanner`), then a `Slot` for the widget's own nodes. It lays out `media` and
`body` slots over each other, or side by side from 460px. Then comes its footer (`StoryFooter`), with up to two buttons
of the widget's own.

A story's banner, flashes, headline, sponsor, links and footer aren't components but the kit's blocks (`../blocks`).
They're code, so a fix reaches every library at once, where a component is a copy in each.
