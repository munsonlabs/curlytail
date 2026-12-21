# core/src/blocks

The pieces widgets are built from. `builtin/` holds the built-ins, one SFC each.

`purify.ts` loads DOMPurify apart, the first time something has markup to clean (a Text's, the Html embed's, an SVG), so
a page whose text is plain never downloads it. `purify()` starts it and answers it once it's in, reactively, so what
drew without it draws again. Each user makes an instance of its own, so a hook on Curlytail's leaves the app's
DOMPurify as it was.

- A block's spec is written once, in the plain `<script>` of its SFC: `export const spec = { type, container, props }`,
  each prop with its type and default. Its `<script setup>` takes its Vue props from it with
  `defineProps(blockProps(spec))` (`builtin/shared.ts`), so what's checked and what's drawn can't disagree.
- Props have no Vue `type`: Boolean casting would turn a missing prop into `false` before its default applies.
- A block draws its own class (`w-stack`). What the node passes (`data-node-id`, later its style and click) falls
  through to its root element.
- Its CSS reads design tokens only (`var(--w-card-padding)`), never a value of its own and never a fallback. Each
  token's default is in `theme/styles.css`, and a theme sets the rest.

`icon/` is an entry of its own, `@curlytail/core/icon`: the `Icon` and `IconButton` blocks, drawn by sigil from a kit's
icon set, every SVG cleaned (its own README).

`video/`, `embeds/` and `forms/` are entries of their own too, blocks only some apps need (each has its own README):

- `@curlytail/core/video`, a video whose player loads the first time one draws;
- `@curlytail/core/embeds`, a page, inline HTML and a post on X, each made by a kit with its own say;
- `@curlytail/core/forms`, a search box emitting its query.

`region/` holds `createRegionBlock({ type, accepts, max })`, a block a kit makes for a spot on an app's page that editors
fill. It's a stack of what's in it. Its default slot takes only the types it `accepts` and no more than `max`
(validation says so), and nothing at all is drawn while it's empty.

## Adding a built-in

One SFC in `builtin/` like the others, then one line in `builtinBlocks` (`builtin/index.ts`); nothing else lists them.
