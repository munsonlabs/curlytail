# core/src/blocks/embeds

What a widget embeds, `@curlytail/core/embeds`: a page, inline HTML and a post on X. For a user:
[Entries](https://curlytail-docs.pages.dev/core/features/entries#optional-blocks).

| File             | What it does                                                                       |
| ---------------- | ---------------------------------------------------------------------------------- |
| `index.ts`       | The entry: `createIframeBlock`, `createHtmlBlock` and `createTweetBlock`           |
| `kitProps.ts`    | `withKitProps(spec, component, kitProps)`: the block, with the kit's props winning |
| `Iframe.vue`     | A page at an http or https address, at its `height`                                |
| `Html.vue`       | Inline HTML, always cleaned                                                        |
| `prepareHtml.ts` | `prepareHtml(raw)`: the HTML cleaned, and the https scripts it carried             |
| `Tweet.vue`      | A post on X by its `id`, drawn by the kit's `embed`                                |

## Changing it

- **A kit makes each block**, so the entry exports a function for each rather than a block. The kit's props win over
  anything a widget names the same (`kitProps.ts`), as a widget's JSON must never set them.
- An Iframe takes a height only from its own frame. It isn't drawn offline, where it would only show the browser's
  error.
- **An Iframe is sandboxed** (`SANDBOX`): scripts, forms, presenting and popups that leave the sandbox. It has no
  `allow-top-navigation`, so a page inside can't send the app's elsewhere, nor `allow-modals` or `allow-downloads`.
- It draws only a whole http or https address. One on the app's own origin loses `allow-same-origin`, as its scripts
  could otherwise take the sandbox off.
- `prepareHtml.ts` keeps only text, structure, images, tables and links, cleaned by DOMPurify of Curlytail's own
  (`../purify.ts`). Where there's no DOM it answers nothing.
- An Html block's link tapped is its `link` event when the node binds one, else it's followed.
