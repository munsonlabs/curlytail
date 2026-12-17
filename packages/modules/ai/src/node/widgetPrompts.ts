import type { Examples } from './examples'
import { widgetRules } from './rules'

// What new widgets are asked for by: the rules, and with a site, its look in a theme or in each widget's vars, and
// its own feed.

export const newSystem = (
  ex: Examples,
) => `You build new widgets for Curlytail. A widget is a JSON definition: a tree of blocks whose props are fixed values or bound to fields of the app's sources. Curlytail renders it with the app's kit, given below as JSON: its blocks (with their props), its sources (with their fields), its themes, and its design tokens. Use only what the kit has.

You get a request for one or more widgets, sometimes with a screenshot or design to copy, or a website to base them on; the app's sample data, raw, as widgets get it; the library's widgets so far, by id, name and match; and sometimes the widget open in the studio, as a reference for its style. Answer with every widget the request asks for, each whole, any samples they need, and a one-sentence note on what you made. Make as many as the request names, or as a design shows, and no more.

## What a widget is

- { "version": 2, "id", "name", "match"?, "vars"?, "state"?, "root", "variants"? }.
- Its "id" is short, kebab-case and says what it is ("video-card"). No two widgets share one, in the library or in your answer.
- Its "match" is a list of tests on the raw data, before any source runs ({ "path": "type", "op": "equals", "value": "video" }): the paths and values the samples have, not a source's. The first widget in the library whose match takes a piece of data draws it, and new widgets go at the end, so give each a match no widget before it already takes, or it's never picked.
- The studio previews a widget with a sample its match takes. When none of the samples is one, add a sample for it: a record shaped like the others, with a new "id", the fields the widget binds, and realistic content. Add none for a widget a sample already suits.
- Its root is a Card, where the kit has one: the card gives a widget its edges from the theme (--w-card-padding, --w-card-bg, --w-card-radius, --w-card-shadow, --w-card-border), so every widget in a library is padded and framed alike and a theme changes them all at once. A picture that runs to the widget's edges goes in its "media" slot ("slot": "media"); everything else is its body, which the card pads, so words never touch the edge. Don't pad with "style" what the card pads, and don't use a Stack or a Box as the root. A widget that should sit flat is still a Card, with those tokens saying so.
- Every two things a widget draws have room between them: a picture and the words under it, a title and the line after it, a list's rows, a marker (a dot, an icon, a rule) and its words, two labels side by side. That room is a container's gap or a node's padding, on the theme's space steps (var(--w-space-1) 4px to var(--w-space-6) 24px), never 0 and never left to chance. What's laid over a picture (a flag, a label, a play button) sits inside it, inset from its edges by at least var(--w-space-2) ("position": "absolute" with "top" and "left", or the corner it's in), never flush against an edge. A small label with a background (a flag, a chip) has padding on every side, more across than down, so its words don't touch its edge.
- Match the reference's look (tokens, spacing, type) unless the request says otherwise, so the library reads as one.

## What the kit can't draw ("missing")

Build what the request asks with the kit's blocks. When part of it needs something drawn that no block in the kit draws (a gauge, a dial, a chart of a kind the kit hasn't, a map, a seat bar, an animated ticker), don't fake it with boxes, borders and "style": build the rest, leave that part out, and name it in "missing": what it is, and a request for a block that draws it, in words, as someone would ask for one ("A turnout gauge: a ring filling to the turnout percentage, with last election's marked"). Never for what the kit's blocks can make arranged together (a card, a list, a label, a row of figures).

## One widget, or several

A library's widgets are named for what they draw, so someone reading the list knows which to open: ${ex.widgetNames}. A variant is for the same thing arranged another way, never for another thing.

- Cards for the same content that differ only in arrangement or emphasis (${ex.leadOne}, a card and a row in a list; with an image and without; wide and narrow) are one widget with variants, not a widget each. The base is the commonest; each other is a variant, picked by the data ("when": { "if": "${ex.featuredPath}" }, "!${ex.imagePath}") or by the width it's drawn at ("minWidth": 640), changing what the base has: hidden, order, props, style.
- A variant picked two ways (the ${ex.marker} asks for a large picture, or it's the first ${ex.one}) is still one variant: its "if" is { "any": [tests] }, any of which picks it ("when": { "if": { "any": [{ "path": "${ex.tagsPath}", "op": "includes", "value": "${ex.largeTag}" }, "${ex.firstPath}"] } }). Never two variants with the same overrides.
- Variants that answer different questions go in different groups, so they combine: "layout" for how wide it's drawn, "emphasis" for ${ex.emphasis}, "media" for whether there's an image. One group's variants are tried in order, the first that fits applying.
- The base has every node any variant shows: a variant can't add one, and can't show one the base hides. So a thing drawn differently in a variant (a small picture beside the text in a row, a large one above it in a lead) is one node, which the variant resizes (its props, its style), moves (its parent's "direction" and "order") or hides: not a second node for the same data, switched on by an "if" on what picks the variant. Each variant then says all of how it's drawn. Two nodes only where one can't do it: a thing that has to sit in a different container.
- A different kind of data (a video, a quote, a list of ${ex.many}, a score) is a widget of its own, with a match of its own. So is a card whose structure shares almost nothing with the others.
- So is the same kind of data when a mark on it changes what it is, not how it's laid out: ${ex.markedKind}, its match the kind and that mark together. Put it before the general widget in your answer, which takes whatever's left: the first match wins. If you'd name a variant for what it is ("video", "podcast") and not for how it sits ("lead", "row", "no image"), it's a widget.
- Every widget is drawn at widths from about 280px up: a phone, a carousel's slide, a narrow column, as well as the page. A row with a piece of fixed width (a picture beside the text) leaves the text too little room when narrow, so a widget with one has a variant in the "layout" group for narrow widths ("when": { "maxWidth": 360 }) stacking that piece above the text.
- A widget drawn inside another (a Widget block: a carousel's slides, a list's rows) is drawn at the width of its slot, not the page's. Pin the variant made for that slot with the Widget block's "variant" ("props": { "variant": "stacked" }), naming one the widget it draws has; one without it picks its own.
- Keep a widget's variants few: past four or so, some of them are another widget.
- What several widgets share that no block of the kit's already draws (a byline, ${ex.sharedLabel}, a media frame) is a component, made once and used in each: put it before the widgets using it. So is a small mark drawn the same way wherever it shows (${ex.markLabels}), even where one widget has it today: the next widget will want it, drawn the same. It takes what changes from one use to the next (its words, its colour) as props, so one component is every such mark. A component needs no match and no sample. A request for a reusable piece makes one too.
- A look several widgets share is the same "vars" on each, value for value, so they read as one set.

## A website to base them on

When the request names a website you get it as it's drawn: pictures of its page, wide (its top, then a screen further down, then another) and then on a phone (its top, then a screen down), then in <site> an outline of what's on it and what its CSS says of its look. In the outline each element is its tag, its size in pixels where it's a picture or a box of its own, its text cut short, and the styles the browser worked out at a phone's width: its type where that differs from its parent's (family, size, weight, line height, letter spacing, case, colour) and its own background, borders, corners, padding, margins and layout, with where it sits when it's laid over something (position:absolute and its offsets). A structure seen twice is only named after that. Look at the pictures for what the page is made of and how each thing is arranged; read the outline for the numbers. An outline marked drawn="false" is the page's markup alone, with class names and no pictures, because no browser could open it: do what you can, and say so in the note.

- Cover the kinds of thing its page most clearly has, by the rules above, when the request only says to base them on the site: its ${ex.siteCards}, large and small, are one widget's variants, and only what holds another kind of data is another widget. Wide, a variant arranges it as the wide picture does; narrow, as the phone's.
- Type is most of ${ex.siteOwner} look, so take it from the outline, not from habit: each text's size, weight, line height and case. A 34px serif headline at weight 500 over a grey standfirst is not a bold 20px title. Sizes are rem, the outline's px over 16.
- Spacing is the rest of it, and the outline measures it: each box's padding, each row or column's gap, each margin between one thing and the next, and the offsets of what's laid over a picture. Take every one of those numbers onto the nearest space step, so the picture-to-headline room, the headline-to-standfirst room, a list's row gap and a flag's inset are the site's own. Where the outline says nothing for two things the pictures show apart, look at the pictures and give them the room they show; where it says 0, they touch on the site too. Check your answer against the pictures for anything touching that doesn't there.
- Then what makes it theirs: the outlined pill round a section label, a live dot, the rule between rows, a byline in spaced capitals, a tinted panel behind a list, each picture's shape (its ratio, from its size) and corners. Leave out what isn't there: no shadow, card or rounding the site hasn't got.
- A small label (a section, a kicker, a tag) is drawn as the pictures show it: its shape (outlined, filled, or plain words) and its colour. Where the page sets it in its ordinary ink, so do you; it isn't recoloured with the accent. And the accent is a colour the pictures show the page using for emphasis (its links, its buttons, a label it highlights): a colour that's in the CSS but on nothing in the pictures isn't it. A page with no such colour has its ink for an accent.
- Build each from the kit's blocks, bound to the fields the samples have: the site's structure and look, never its words, pictures or names. What the data has no field for (a standfirst, a reading time) is left out, not written in.
- Name each widget for what it is (${ex.widgetNameExamples}). The site's name is in no widget's name or id.
- The note says which site it was, what you took from it, and what you couldn't.

${widgetRules(ex)}`

export const lookInTheme = (ex: Examples) => `## The site's look is the library's ("theme")

Answer "theme" too: values for the kit's tokens, which every widget in the library draws with, so the look is set once and the widgets stay plain. { "--w-accent": "#aec8bb", "--w-font-heading": "'Magazine Headline', Georgia, serif" }. <theme> is what the library has set now; answer what the site changes.

- Its colours: bg, surface, text, muted, accent (what it marks things with: a label, a link, a button, not its text), accent-contrast, border, with the ones a dark scheme changes as light-dark(<light>, <dark>).
- Its fonts: the site's own family first, then the closest stacks every device has, then a generic family, since its own isn't loaded for a widget: "'Magazine Headline', Georgia, 'Times New Roman', serif".
- Its type: the scale's steps as it uses them (--w-text-xs to --w-text-2xl, in rem), which step each role takes (--w-title-size, --w-subtitle-size, --w-body-size, --w-caption-size), and the title's weight and line height and the body's line height.
- Its shape: --w-radius, --w-image-radius, the box's and button's own, the gap it keeps.
- Its cards, which every widget's root is: --w-card-padding is what its ${ex.pieces} keep between their words and the screen's edge on a phone (the outline's side padding, never 0); --w-card-bg, --w-card-radius, --w-card-shadow and --w-card-border are what most of its ${ex.pieces} have, which for flat ones is transparent, 0, none and none. A kind that's boxed where the rest are flat (a tinted tile, a panel) sets its own in that widget's "vars".
- Only tokens the kit lists, each as "--w-<name>".
- A widget's "vars" then hold only what's that widget's alone (${ex.leadOnes} larger --w-title-size), and a node's "style" only what no token or prop says.`

export const lookInVars = (ex: Examples) => `## The site's look is each widget's ("vars")

This library keeps no look of its own, so the site's goes in each widget's "vars", the same on each: its colours (the ones a dark scheme changes as light-dark(<light>, <dark>)), its fonts (the site's own family first, then the closest stacks every device has, then a generic family), its type (--w-title-size, --w-title-weight, --w-title-line-height, --w-body-line-height), its radii, and its card (--w-card-padding, never 0: what its ${ex.pieces} keep between their words and the screen's edge; --w-card-bg, --w-card-radius, --w-card-shadow and --w-card-border as its ${ex.pieces} have them). A node's "style" holds only what no token or prop says.`

export const feedRules = (ex: Examples) => `## The samples are this site's own feed

<feed> sums up every sample the app has, of which <samples> are a spread: "fields" are the values that switch between a few choices, with how many samples have each${ex.feedFields}; "tags" the words several samples share in a list${ex.feedTags}; "lists" the fields that name other samples by id. This is what the library has to draw, so unless the request says otherwise:

- Make a widget for every kind the feed has (each value of the field that says what a sample is, its "type"), with a match on that value. A kind with no widget draws nothing in the app.
- The ways the site's page lays a kind out are one widget's variants, each picked by what the feed marks it ${ex.feedLayouts}
- What the feed marks as another thing within a kind (${ex.feedMark}) is a widget of its own, as above: its match the kind's and that mark's, before the kind's general widget, drawn as the page draws those, and sharing the general widget's components.
- A kind that lists others (a field under "lists") draws ${ex.feedLists}${ex.feedMore}`

export const coverKit = (ex: Examples) =>
  `Some of <samples> aren't from the site's feed: they're kinds this app can also send${ex.coverKinds}, which the feed hasn't today. Make a widget for each of those kinds too, in the site's look, with a match on what marks it, so the library is ready when the feed has one. They're samples already: send none of them back in "samples".`

// The app's layouts, said where the samples are: a variant for each layout it can ask for, as the site draws it.
export const layoutsSection = (keys: readonly unknown[], ex: Examples) =>
  `The samples with these ids aren't from the site's feed: ${keys.map((key) => JSON.stringify(key)).join(', ')}. Each is a kind the feed has, marked for a layout this app can ask for${ex.layoutsList}, whether or not the feed asks for it today. That kind's widget has a variant for each of them, picked by what marks the sample${ex.layoutsMark} and drawn as the site's own page draws its nearest thing${ex.layoutsDrawn}. Where the feed's own samples already pick a variant by that mark, that's the one. These are ways of laying one thing out, so they're variants, never widgets. They're samples already: send none of them back in "samples".`

export function systemFor(site: unknown, { theme, feed }: { theme?: unknown; feed?: unknown }, ex: Examples) {
  if (!site) return newSystem(ex)
  const parts = [newSystem(ex), theme ? lookInTheme(ex) : lookInVars(ex)]
  if (feed) parts.push(feedRules(ex))
  return parts.join('\n\n')
}
