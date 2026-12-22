# kit/src/widgets

What a new library starts with, as JSON. `index.ts` lists them in order, and the first whose `match` holds draws a
story.

Curlytail's starter components, the kit's own (`../components`) and `media-frame` go last. A component is published in
the same library and never matched: a widget uses it as a block whose type is its id. But a published index lists it
without a match, which a reader's page would take as holding for any story.

| File                  | What it draws                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| `article-card.json`   | A news story on the library's `story-card`                                                               |
| `live-blog.json`      | Live coverage on the story card, with its latest posts                                                   |
| `live-updates.json`   | Live updates fetched from the story's `endpoint` (`remote`): headline and latest posts                   |
| `video-tile.json`     | A video on the story card: the player, then its section, headline and standfirst                         |
| `gallery-card.json`   | Photos (`gallery` or `photo`): a carousel of them, with their captions                                   |
| `podcast-row.json`    | A podcast: its artwork with play or pause, its show, headline and length                                 |
| `event-card.json`     | An event: a date tile, its headline, where, Find out more and Add to calendar                            |
| `pull-quote.json`     | A pull quote, its words large and who said it under them                                                 |
| `section-header.json` | A section's header, its headline opening its link                                                        |
| `external-link.json`  | A link out of the app: its picture, headline, and the source and site it goes to, opened through the app |
| `term.json`           | A term to follow, its colour on its button; a pill, or the button alone, by its editors' classes         |
| `follow.json`         | Terms of a taxonomy to follow, each its own button, more on Show more; three columns when wide           |
| `search.json`         | A search box opening the site's results page                                                             |
| `group.json`          | A group of stories under its headline, each drawn by its own widget; two columns when wide               |
| `catch-up.json`       | A catch-up strip on the story band, a tile a story                                                       |
| `carousel.json`       | A carousel of stories on the story band, each drawn by its own widget                                    |
| `feed.json`           | Another feed's stories inline, each drawn by its own widget (`StoryFeed`)                                |
| `edition.json`        | The edition a story names, else the newest, on the edition card                                          |
| `storefront.json`     | Every edition the app has, each an edition card, the newest large on top                                 |
| `iframe.json`         | A page embedded on the story card                                                                        |
| `inline-html.json`    | Inline HTML on the story card, cleaned, its scripts run only where the kit allows them                   |
| `social-post.json`    | A post from social media, drawn from the story alone                                                     |
| `advert.json`         | An advert story's slot (`AdSlot`), filled by the app's ad service                                        |
| `opinion-card.json`   | An opinion piece on the story card                                                                       |
| `webcam-card.json`    | A webcam: the live page the story embeds, in an Iframe, in the media frame                               |
| `notice-card.json`    | A notice to mariners on the story card, with no footer                                                   |
| `tide-times.json`     | Today's tides on the story card, with no footer, fetched by the widget                                   |
| `media-frame.json`    | The component the webcam draws on                                                                        |

Each widget's JSON says what it shows, its classes and how it lays out when narrow or wide.
