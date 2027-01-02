# kit/src/webviews/article/widgets

The article page's parts, as JSON: what a new library's article page starts with.

| File                         | What it draws                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `article-header.json`        | Its kicker (Live for live coverage), headline, byline and when, then Larger text, Share and Save |
| `article-body.json`          | Its picture, its standfirst in the look's heading font, and the story itself                     |
| `article-above-related.json` | An empty `PageSpot`, for an editor to fill                                                       |
| `related-card.json`          | A Card for each related story, its kicker and headline, tapped to open it                        |

The body's text is a little larger than a card's. It's larger still in `large-text`, when the reader asked for it
(`page.largeText`). The related layout's slots draw the related cards.
