# core/src/blocks/builtin

| Block      | Holds children | Props                                                                                                                                                                       |
| ---------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Stack`    | yes            | `direction` (column, row), `gap`, `align`, `justify`, `wrap`                                                                                                                |
| `Box`      | yes            | `direction`, `gap`, `align`; a padded, rounded box                                                                                                                          |
| `Card`     | yes, by slot   | `gap`; a body, and a `header`, `media` and `footer` by name                                                                                                                 |
| `Grid`     | yes            | `columns` (2), or `minWidth` for as many as fit it, `gap`, `align`                                                                                                          |
| `Carousel` | yes            | `itemWidth` (a slide's), `gap`, `snap`, `arrows`, `dots`, `arrowsAt` (auto, row, bar)                                                                                       |
| `Repeat`   | once per item  | `items`, bound to a list; `limit` (0 for all), `direction`, `gap`                                                                                                           |
| `Text`     | no             | `text`, `variant` (title, subtitle, body, caption), `lines` to clamp to, `prefix`, `suffix`, `html`                                                                         |
| `Time`     | no             | `value`, a date; `format` (relative, compact, date, time, datetime, schedule, day, month, weekday), `timeZone`, `variant`, `prefix`, `suffix`                               |
| `Image`    | no             | `src` (http or https), `alt`, `ratio` (16/9, 4/3, 1/1, 3/4, auto), `fit` (cover, contain); lazy unless its widget's `eager`, in the size that fits where the kit has others |
| `Avatar`   | no             | `src` (http or https), `name`, its initials without a picture, `size` (sm, md, lg)                                                                                          |
| `Badge`    | no             | `text`, `tone` (accent, neutral, alert)                                                                                                                                     |
| `Rating`   | no             | `value`, stars filled to it, a part star in part; `max` (5), `showValue`                                                                                                    |
| `Progress` | no             | `value` of `max` (100), a bar; `tone` (accent, success, alert), `label`                                                                                                     |
| `Button`   | no             | `label`, `variant` (solid, outline, ghost), `active`, `activeLabel`, `icon`, `activeIcon`, `iconPosition` (start, end)                                                      |
| `Link`     | no             | `text`, `href` (relative, http, https, mailto or tel)                                                                                                                       |
| `Spacer`   | no             | `size`, `grow`                                                                                                                                                              |
| `Divider`  | no             | none                                                                                                                                                                        |
| `Widget`   | no             | `widget`, another of the library's by id, else the first `data` matches; `data`, else the widget's own; `variant` to pin                                                    |

A Card's spec names its `slots`: a child saying `"slot": "footer"` draws in its footer, one saying none in its body,
and a place no child goes in isn't drawn. A Repeat's spec says `repeats`: it hands its slot each item it draws, with its `index` and the `count` drawn, and the
renderer draws its children for each. Its `items` `accepts` only a list, so it takes a binding, never words in the
widget; anything but a list draws nothing. A Repeat inside a Grid or a Carousel draws its items as their cells or
slides (`display: contents`), so a list of cards lays out as the cards would. A prop takes a binding only when its spec says what it `accepts`: a Text's
and a Link's `text` and a Button's `label` a string or a number, an Image's `src` and `alt`, a Link's `href` and a
Button's `activeLabel`, `icon` and `activeIcon` a string, a Button's `active` a boolean; a Time's `value` a string or a number, an Avatar's
`src` and `name` a string, a Badge's `text` a string or a number and its `tone` a string, a Rating's and a Progress's
`value` a number, a Progress's `label` a string or a number, and a Carousel's `dots` a boolean and `arrowsAt` a string.
A value out of its range is held to it: a Rating's between none and its `max`, a Progress's between none and its `max`
(100 for a `max` that isn't above nothing), and an option a block hasn't got is its default.

A Carousel is a row that scrolls sideways, a slide its `itemWidth` (`--w-carousel-item-width`, 80%, so the next one
peeks in), snapping to each with `snap`. `carousel.ts`, with no Vue, says what draws around the row
(`carouselControls`): its `arrows` over the row, or in a bar under it with its `dots` (`arrowsAt`: `auto` puts them
in the bar when there are dots), and which slide it's at (`nearestSlide`), the one starting nearest the row's start, the
last once it's scrolled to its end. `useCarousel.ts` reads that from the row as it scrolls, resizes or its slides come
and go, and scrolls it a slide on (`step`) or to one (`goTo`); `CarouselArrows.vue` (Previous and Next, gone at either
end) and `CarouselDots.vue` (one a slide, the current one solid) draw it and ask for a scroll, nothing more. The
node's marks go on the whole carousel, its controls included.

A Time draws its `value`, a date or the milliseconds since 1970, as `formatTime.ts` formats it, with no Vue, in the
reader's locale and the `timeZone` given (else, or for one that isn't, the reader's own): `relative`, "3 hours ago"
within a week and the date before that or for one still to come, `compact` ("now" within the hour, "5h" the same day,
"28.02" before), or one of `Intl`'s; a value that isn't a date draws nothing. It's a `<time>` with its moment as
`datetime`, drawn as a Text of its `variant` is.

The Widget block draws another of the library's widgets inside this one (`../../render/nesting.ts`), with the kit,
context, theme and scheme of the one around it: the one its `widget` names, else the first its `data` matches that
isn't drawn around it, with its `data` (an object, bound), else what the widget around it draws, in its `variant` when
it has it. It draws nothing with no library around it, for a widget the library hasn't got, or for one it would draw
inside itself. Drawn with a library loader's kit (its `library`), it loads the widget it names the first time it's
drawn, and the `<Widget>` inside it the widget its data matches, each drawn once it's in. The main entry exports it as `NestedWidget`, for a kit's own block that draws each of its items with
the library's widgets (`h(NestedWidget, { data: item })`).

A Text with `html` draws a few inline tags of its text (`b`, `strong`, `i`, `em`, `u`, `s`, `sub`, `sup`, `small`,
`mark`, `span`, `br`, `code`) and links, cleaned by `html.ts`: `sanitizeHtml` leaves plain text as it is, decodes text
with entities alone through the browser's own parser, and cleans markup with DOMPurify (`../purify.ts`), keeping only a
link's `href`, on a scheme a Link may have or the page's own site; every other tag is unwrapped to its text, and a
script goes with what's in it. The main entry exports `sanitizeHtml`, for a kit's own block to clean its HTML the same
way. Until DOMPurify is in, markup draws as its text, then again once it is. Without `html`, tags are drawn as the words
they are. A Text's `prefix` and `suffix` draw around its text, never alone, and are always words, `html` or not.

A Button's `icon` (its `activeIcon` while it's `active`) is drawn beside its label by the kit's `Icon` block, before it
or, with `iconPosition: end`, after, `button-icon-size` across and `button-icon-gap` from it. Icons are
`@curlytail/core/icon`'s, so a kit without them pays nothing for a Button: its buttons draw their words alone.

Where the kit knows how to ask for a picture at other widths (`createKit({ srcsetFor })`, `(src, data) => srcset`,
given the address and the widget's data, answering `undefined` for a picture it can't), an Image sets that `srcset`,
and `sizes` to the width it's drawn at (`../../render/useWidth.ts`), so the browser loads the smallest that fills it
at the screen's density, and a larger one if it's drawn wider. It waits to be measured before it's drawn, so only the
one that fits is ever loaded.

`index.ts` gathers them as `builtinBlocks`, each spec with its `component`. `shared.ts` holds `blockProps` and what the
blocks read their props through: `toText`, `isBlank`, `toFlexAlign`, `clamp`, `gridColumns` (a Grid's columns, fixed
or as many as fit), and `safeAddress`, which keeps a widget's JSON from linking to anything that runs code.
