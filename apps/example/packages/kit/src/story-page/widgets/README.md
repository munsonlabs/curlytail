# kit/src/story-page/widgets

The story page's parts, as JSON: what a new library's story page starts with.

| File                            | What it draws                                                                                                                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `story-page-header.json`        | Its kicker (Live for live coverage), headline, byline and when, then Larger text, Share and Save                                                                                    |
| `story-page-body.json`          | Its picture, its standfirst in the look's heading font, and the story itself, a little larger than a card's; larger still in `large-text`, when the reader asked (`page.largeText`) |
| `story-page-above-related.json` | An empty `PageSpot`, for an editor to fill                                                                                                                                          |
| `related-card.json`             | A Card for each related story, its kicker and headline, tapped to open it, which the related layout's slots draw                                                                    |
