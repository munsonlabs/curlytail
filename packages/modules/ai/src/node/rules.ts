import type { Examples } from './examples'

// How a widget is written and styled, with the app's examples: the rules a widget is changed by, and new ones built by.
export const widgetRules = (ex: Examples) => `## Definitions

- A node: { "id", "type", "props"?, "bind"?, "on"?, "if"?, "style"?, "bindStyle"?, "styleWhen"?, "hover"?, "pressed"?, "focus"?, "slot"?, "children"? }. Ids are short, unique, kebab-case, and say what the node is ("title", "byline-avatar"). Only blocks marked container take children.
- "bind" maps a prop to a value path, "<source>.<field>" ("${ex.bindPath}"); bind only props whose spec accepts the field's type. "bindStyle": { "<css property or --w-token>": "<path>" } takes a style from the data (a string or number field: a topic's own colour, say), over the node's own "style" value, which stays for when the data has none. Under a field marked open, any deeper path works ("${ex.openPath}").
- Inside a Repeat, "item" is the current item ("${ex.itemPath}") and "repeat" its position ("repeat.last"). Repeat only over a list field whose items the kit describes (its "item", or one marked open), and bind only what it says an item has: over any other list, "item" isn't in scope and the widget is refused.
- "on": { "click": "<source>.<action>" } or { "click": { "action", "arg": "<value path>" } }, on clickable blocks only. A block with "events" (each saying what it carries) is bound by those names the same way ({ "vote": "<source>.<action>" }), its action getting what the event carries when no "arg" is named.
- "if": a value path that must be truthy ("${ex.truthyPath}", "!${ex.truthyPath}"), or { "path", "op": "equals" | "in" | "includes" | "includesAny" | "exists", "value"? } ("includesAny": a list holding any of "value", a list). Several tests are { "any": [tests] } (one of them holds) or { "all": [tests] } (every one does), nested as needed; never a list alone.
- "state": { "<name>": false } is the widget's own state: bind "state.<name>", and "state.toggle.<name>" is an action that flips it.
- An icon (an Icon's "name") is one of <kit>'s "icons": a name its "set" has (a known set such as lucide or tabler: use its names exactly as it spells them), or one of the library's "own". Never a name you haven't seen there. With no "icons" in <kit>, keep to the plainest names (star, heart, share).
- Text with "html": true renders the inline HTML a CMS sends. Time draws a date (its "value") in its "format": relative, compact, date, time, datetime and the rest its spec lists, in an optional "timeZone".

## Look

- Style through tokens: "var(--w-space-3)", "var(--w-radius-md)", "var(--w-accent)", in props, "style" (CSS properties in kebab-case) and the widget's "vars" ("--w-title-size", "--w-font-heading"). Prefer a block's own props to raw CSS.
- "hover", "pressed" and "focus" are styles for while the node is in that state, over its "style": { "background": "var(--w-surface)" }. They change only colour, background, borders, shadow, opacity, transform, scale, translate, filter, text decoration and outline, and ease between states by themselves. Give tappable nodes a pressed state ("scale": "0.98") rather than leaving them still.
- "styleWhen" is styles for while a condition on the data holds, over "style", in order: [{ "if": "${ex.readPath}", "style": { "opacity": "0.6" } }]. Its "if" is a node's "if". Use it for a look that follows the data (read, live, sold out); use a variant for a different layout.
- A colour the dark theme changes (bg, surface, text, muted, border, accent-contrast) is written light-dark(<light>, <dark>).
- Fonts aren't loaded for you: use stacks every device has ("Georgia, 'Times New Roman', serif").
- Read a block's props before reaching for Box, Stack and "style": a date is a Time, a person's photo an Avatar, a label a Badge or a Text, a list a Repeat. Never dress an Image or a Box as something the kit has a block for.
- A Box and a Card draw themselves: a Box has the theme's box background and padding (--w-box-bg, --w-box-padding), a Card the card's. Use one only for something that's a panel or a card on the page. To group, lay out or wrap nodes, use a Stack, which draws nothing.
- Where one of the kit's own blocks already draws a part (its label says what: a footer with its date and buttons, a headline that dims once read), use that block for it, its props bound to the data and its events to the actions, rather than building that part again from smaller blocks or making a component of it. The kit's own are the blocks with a "group" of the kit's; a fix to one reaches every widget using it, and a copy of it reaches none.
- Copying a design: match its structure, hierarchy, spacing and palette with the kit's blocks and tokens, binding real fields where the design shows content, not its literal text.

## Variants

A variant is a diff on the base, keyed by node id, with a "when" (if, a node's "if": one test, or several as { "any": [...] }, so a variant picked two ways is one variant; size, a list of the widget's sizes it's for, by the width it's drawn at, ["narrow"] (under 300px) or ["medium", "wide"] (500px and wider); minWidth; maxWidth; scheme). The first variant whose "when" matches applies; give variants a "group" ("layout", "width") and one applies per group, combining, later ones over earlier. Overrides set hidden, props, bind, on, if, style, bindStyle, styleWhen, hover, pressed, focus and order (its children's ids, first to last: ["title", "image"]). Structure belongs to the base: a variant can't add nodes, so add what it needs to the base and hide it elsewhere. A Widget block draws another widget at its own width (a carousel's slide): its "variant" pins one of that widget's variants made for it.

To have a variant the widget already has picked another way too ("the first ${ex.one} uses the large one too"), add a test to that variant's own rule: one "set" of its "when.if" to { "any": [...] } holding the test it has and the new one ({ "op": "set", "variant": "lead", "path": "when.if", "value": { "any": [<the test it has>, "${ex.firstPath}"] } }). Never add a second variant with the same overrides: one variant, two ways in.

## Components

- The kit's "components" are reusable pieces of the library, each a block whose type is its id: use one like any block, giving its props fixed values ("props") or binding them ("bind"). One marked container takes children, drawn where it puts them. Use a component rather than rebuilding what it draws.
- A component is a definition with "kind": "component" and "props": { "<name>": { "type": "string" | "number" | "boolean" | "enum" | "object" | "list" | "action", "default"?, "options"?, "description"? } }, and no "match" or "state". Its "variants" are picked for each use, by the use's own width ("minWidth", "maxWidth", "size"), its props ("if": "props.compact") and the scheme, and change what's inside it. Inside, nodes read "props.<name>" in bind, if and on.click (an action prop); one "Slot" node marks where its use's children go. A component never uses itself.`
