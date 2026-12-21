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

More on some of them:

- **`article-card.json`** shows its flashes or kicker, headline, standfirst and sponsor beside its picture. Then come
  the stories under it, a padlock when it's locked, Share and Save. Its editors' `layout-image-*` classes lay it out
  (large, small, none, only), and set its width (narrow, wide).
- **`live-blog.json`** shows a Live badge while it's live, "Updated 4 minutes ago", its headline and latest three posts.
  Once ended, it shows one post and the full coverage. Narrow, it shows one post.
- **`live-updates.json`** fetches again as often as the story asks.
- **`video-tile.json`** uses the story's picture as the poster, with its length over it.
- **`gallery-card.json`** keeps each photo at 4/3, so its room is kept while it loads. It shows its headline and
  "12 photos". A photo tapped opens its link, else the app's gallery at it. A `photo` shows one picture alone.
- **`podcast-row.json`** plays in the app's player when tapped. It comes image only, narrow and wide.
- **`event-card.json`** shows its month in the eyebrow colour's bold capitals over its day, and "In your calendar" once
  added. It comes narrow and wide.
- **`catch-up.json`** gives each story a tile, with its picture, headline and a padlock when locked, opening it. The
  story can make it swipe only.
- **`carousel.json`** shows a dot a story when it asks. The story can make it video, or swipe only.
- **`feed.json`** reads the feed its `endpoint` names. It's two columns when wide.
- **`edition.json`** shows the edition's cover, Read and its download. Its classes make it large or cover only.
- **`storefront.json`** is a grid, pinned left, or covers alone, by its classes. It's 3 across from 480px and 4 from
  720px.
- **`iframe.json`** puts the story's params on its address, which the app rewrites. It's drawn at the height it asks
  for.
- **`social-post.json`** shows who posted it, what they said, when, and a link to it.
- **`advert.json`** is kept on screen when it's the first story and asks to be.
- **`opinion-card.json`** shows its writer as the kicker and its headline, both in italics. Its standfirst is muted,
  then comes the card's footer.
- **`notice-card.json`** shows its headline as the kicker, then its HTML, cleaned as it's drawn (Html), with its
  emphasis and links kept.
- **`tide-times.json`** fetches the tides from the address the story gives, and again every quarter hour. It shows a
  line while they're asked for, or when they're missing.
- **`media-frame.json`** is a card with what the use gives its `Slot`, edge to edge. Then come a kicker and a headline,
  its props, as the video tile has them.
