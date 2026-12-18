# kit/src/widgets

What a new library starts with, as JSON, `index.ts` listing them in order: the first whose `match` holds draws a story.
A component is listed with them, published in the same library, and never matched: a widget uses it as a block whose
type is its id.

| File                | What it draws                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `story-card.json`   | A news story: its picture, kicker, a Subscribers badge when it's locked, headline, standfirst, when, and a Save button; narrow, no standfirst |
| `live-card.json`    | Live coverage: an alert-coloured top edge, a pulsing Live kicker, its headline and standfirst, and when it was updated                        |
| `opinion-card.json` | An opinion piece: its writer as the kicker, its headline in italics, its standfirst muted, and Save                                           |
| `video-card.json`   | A video: the story's video, its picture as the poster, in the media frame                                                                     |
| `webcam-card.json`  | A webcam: the live page the story embeds, in an Iframe, in the media frame                                                                    |
| `notice-card.json`  | A notice to mariners: its HTML, cleaned as it's drawn (Html), its emphasis and links kept                                                     |
| `tide-times.json`   | Today's tides, fetched by the widget from the address the story gives, again every quarter hour; a line while they're asked for or missing    |
| `media-frame.json`  | The component the video and webcam share: a card with a kicker and headline, its props, over what the use gives its `Slot`                    |
