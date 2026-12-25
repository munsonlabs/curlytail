# core/src/blocks

The pieces widgets are built from. For a user: [Blocks](https://curlytail-docs.pages.dev/core/concepts/blocks).

| Folder or file | What it holds                                                                     |
| -------------- | --------------------------------------------------------------------------------- |
| `builtin/`     | The blocks every kit has, one SFC each                                            |
| `icon/`        | `@curlytail/core/icon`: `Icon` and `IconButton`, drawn by sigil                   |
| `video/`       | `@curlytail/core/video`: a video whose player loads the first time one draws      |
| `embeds/`      | `@curlytail/core/embeds`: a page, inline HTML and a post on X, each made by a kit |
| `forms/`       | `@curlytail/core/forms`: a search box emitting its query                          |
| `carousel/`    | `@curlytail/core/carousel`: a row of slides that scrolls sideways                 |
| `region/`      | `createRegionBlock`: a spot on an app's page that editors fill                    |
| `purify.ts`    | DOMPurify, loaded apart the first time something has markup to clean              |

## Changing it

- **A block's spec is written once**, in the plain `<script>` of its SFC. Its `<script setup>` takes its Vue props from
  it with `defineProps(blockProps(spec))`, so what's checked and what's drawn can't disagree.
- Props have no Vue `type`: Boolean casting would turn a missing prop into `false` before its default applies.
- A block draws its own class (`w-stack`). What the node passes (`data-node-id`, its style and click) falls through to
  its root element.
- Its CSS reads design tokens only (`var(--w-card-padding)`), never a value of its own and never a fallback. Each
  token's default is in `theme/styles.css`.
- `purify()` answers DOMPurify reactively once it's in, so what drew without it draws again. Each user makes an
  instance of its own with `ownPurifier()`, so a hook on Curlytail's leaves the app's DOMPurify as it was.
- **Adding a built-in** is one SFC in `builtin/` and one line in `builtinBlocks` (`builtin/index.ts`).
