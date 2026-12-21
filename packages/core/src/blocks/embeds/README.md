# core/src/blocks/embeds

What a widget embeds, `@curlytail/core/embeds`: a page, inline HTML and a post on X. Each is made by a kit, which has its
own say on what a widget's JSON can never set (`kitProps.ts`). So the entry exports a function for each rather than a
block: `createKit({ blocks: [createIframeBlock(), createHtmlBlock(), createTweetBlock({ embed })] })`.

| File          | What it does                                                                       |
| ------------- | ---------------------------------------------------------------------------------- |
| `index.ts`    | The entry: `createIframeBlock`, `createHtmlBlock` and `createTweetBlock`           |
| `kitProps.ts` | `withKitProps(spec, component, kitProps)`: the block, with the kit's props winning |
| `Iframe.vue`  | A page at an http or https address, at its `height`                                |
| `Html.vue`    | Inline HTML, always cleaned                                                        |
| `html.ts`     | `prepareHtml(raw)`: the HTML cleaned, and the https scripts it carried             |
| `Tweet.vue`   | A post on X by its `id`, drawn by the kit's `embed`                                |

**`index.ts`.** `createIframeBlock({ heightEvent })`, `createHtmlBlock({ allowScripts, loadScript })` (`loadScript`
adds a script tag by default) and `createTweetBlock({ embed })`.

**`kitProps.ts`.** The component is given the kit's props over anything a widget names the same.

**`Iframe.vue`.** Its `height` is pixels for a number, else CSS. The page inside can ask for another height with
`postMessage({ event, height })`, the event its kit names, and only from its own frame. It fades in once loaded. It isn't
drawn offline, where it would only show the browser's error.

**`Html.vue`.** A link tapped in it is its `link` event when the node binds one, else it's followed. The https scripts
it carries run, through the kit's `loadScript`, only when the widget asks (`allowScripts`) and the kit allows.

**`html.ts`.** Only text, structure, images, tables and links are kept. Scripts, styles, frames, forms, handlers and
addresses that would run code go. It's cleaned by an instance of DOMPurify of Curlytail's own, loaded the first time
there's markup (`../purify.ts`). Where there's no DOM it answers nothing.

**`Tweet.vue`.** The kit's `embed(element, { id, theme })` draws it in the widget's own scheme, and may answer how to
stop. Until then, or with no `embed`, it's a link to the post.
