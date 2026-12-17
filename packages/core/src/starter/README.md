# core/src/starter

`@curlytail/core/starter`: JSON components of Curlytail's own blocks and tokens, reading no app's sources, so any kit
can start from them: a widget gives them its data as props. A kit adds them to its library
(`[...starterComponents, ...widgets]`), and they're edited, published and loaded as its own components are.

| File              | What it is                                                                                    | Props                                              | Slots          |
| ----------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------- |
| `media-card.json` | A Card: an image on top, an eyebrow line, a title and a summary, then what it's given         | `image`, `imageAlt`, `eyebrow`, `title`, `summary` | default        |
| `meta-row.json`   | A row: what it's given at the start (a date, a byline), its `end` slot's at the end (actions) | none                                               | default, `end` |
| `chips.json`      | A row of Badges, one for each item of a list (its `text`), all in one `tone`                  | `items`, `tone`                                    | none           |
| `date-tile.json`  | A date's month over its day, in the reader's locale                                           | `date`                                             | none           |
| `band.json`       | A band in the accent with a title, round a strip or a carousel                                | `title`                                            | default        |
| `index.ts`        | The entry: `starterComponents`, in that order                                                 |                                                    |                |

They look as the theme does, reading its tokens alone, so a kit's theme restyles them, and a use's `style` or a widget's
`vars` change one.
