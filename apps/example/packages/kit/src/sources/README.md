# kit/src/sources

What a widget reads and runs. Each is a `defineSource` with its `fields`, reading a story as the app has it (`Story`)
and the bridge, its context. `index.ts` is `kitSources`, in the order a studio lists them.

| File          | Source     | What a widget gets                                                                                                   |
| ------------- | ---------- | -------------------------------------------------------------------------------------------------------------------- |
| `story.ts`    | `story`    | The story itself: its headline, byline, image, link and the rest                                                     |
| `app.ts`      | `app`      | The reader and the app, open, so a layout's rules read it: subscriber, publication, the newest edition, what's saved |
| `strings.ts`  | `strings`  | The app's own words by id, open, so any id binds                                                                     |
| `time.ts`     | `time`     | When it was published: for a Time block, "2 hours ago", in full, in the last hour                                    |
| `reading.ts`  | `reading`  | How long it takes to read, in the app's words when it has them                                                       |
| `labels.ts`   | `labels`   | Breaking, exclusive, opinion, sponsored and the one to show; its sponsor; its flashes still showing                  |
| `topic.ts`    | `topic`    | Its topic or term, followed or not, and following it; a follow story's terms, each followed on its own               |
| `related.ts`  | `related`  | The stories it names, of those the page has                                                                          |
| `group.ts`    | `group`    | What a group, a catch-up strip or a carousel holds, carried or by id                                                 |
| `actions.ts`  | `actions`  | Open it (or the story passed), its link, an address; save, unsave and share                                          |
| `event.ts`    | `event`    | When it starts, where, and adding it to the reader's calendar                                                        |
| `edition.ts`  | `edition`  | The edition it names, else the newest, and every edition, for a storefront                                           |
| `video.ts`    | `video`    | What it plays, its poster and how long it runs                                                                       |
| `gallery.ts`  | `gallery`  | Its photos, "12 photos", and a photo tapped: its link, else the app's gallery at it                                  |
| `podcast.ts`  | `podcast`  | Its show, length and artwork, playing in the app's player, and playing or pausing it                                 |
| `live.ts`     | `live`     | Still live or not, its posts newest first, "Updated 4 minutes ago"                                                   |
| `quote.ts`    | `quote`    | A pull quote's words and who said it                                                                                 |
| `advert.ts`   | `advert`   | An advert's unit, sizes, refresh and targeting, and the app's ad service, none where there's none                    |
| `embed.ts`    | `embed`    | An iframe's address and height, inline HTML, and a social post                                                       |
| `search.ts`   | `search`   | What the box says, the orders, and submitting: the site's results page opened                                        |
| `remote.ts`   | `remote`   | The JSON at the story's `endpoint`, again every `refreshSeconds`                                                     |
| `timeline.ts` | `timeline` | Where on the page the widget is: its position, the first or last, among the saved                                    |

More on some of them:

- **`story`** has the headline, standfirst, section, kicker, byline, image, its link and the site it goes to, classes,
  saved, read, locked and live.
- **`edition`** gives the edition's cover, cost and download, and opens, downloads or removes it.
- **`embed`** puts the story's params on an iframe's address, and the app rewrites it. A social post has its author,
  words and link.

The rest are what they share: `context.ts` (the bridge from the context, and an address made whole), `items.ts` (a
story, an edition and a term as a list's item), `timeAgo.ts`, `flashes.ts` (those still showing) and `embedAddress.ts`
(an iframe's address with its params).

A source never decides a paywall, and the kit's `track` tracks taps, whatever the widget. An action only asks the
bridge. It says the rarer events itself: an event added, an edition opened, a podcast played.
