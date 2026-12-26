# kit/src/components

Library components the widgets share, JSON like them and published with them. Change one, and every widget using it
changes with the next release. A widget uses one as a block whose type is its id
(`{ "type": "story-card", "props": { "footer": false }, "children": [...] }`). `index.ts` lists them as `components`.

| File                | What it is                                                                                                       | Props                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `media-card.json`   | A Card: an image on top, an eyebrow line, a title and a summary, then what it's given                            | `image`, `imageAlt`, `eyebrow`, `title`, `summary`              |
| `meta-row.json`     | A row: what it's given at the start (a date, a byline), its `end` slot's at the end (actions)                    | None                                                            |
| `chips.json`        | A row of Badges, one for each item of a list (its `text`), all in one `tone`                                     | `items`, `tone`                                                 |
| `date-tile.json`    | A date's month over its day, in the reader's locale                                                              | `date`                                                          |
| `band.json`         | A band in the accent with a title, round a strip or a carousel                                                   | `title`                                                         |
| `story-card.json`   | The card a story's widget sits on, with its banner, slots and footer                                             | `footer`, `date`, `readTime`                                    |
| `story-band.json`   | A band with the story's headline around a strip of stories it's given                                            | None                                                            |
| `edition-card.json` | An edition: its cover, title, date and cost, Read, and its download, each action run on the `edition` it's given | `layout` (small left, large, cover only), and the edition's own |
| `media-frame.json`  | The card a webcam sits in, its media edge to edge over its kicker and headline                                   | `section`, `headline`                                           |

**`story-card.json`** has its banner (`StoryBanner`), then a `Slot` for the widget's own nodes. It lays out `media` and
`body` slots over each other, or side by side from 460px. Then comes its footer (`StoryFooter`), with up to two buttons
of the widget's own.

The first five read only Curlytail's blocks and tokens, none of the kit's, so another kit can copy them as they are.

A story's banner, flashes, headline, sponsor, links and footer aren't components but the kit's blocks (`../blocks`).
They're code, so a fix reaches every library at once, where a component is a copy in each.
