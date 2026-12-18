# core/src/element

`@curlytail/core/element`: custom elements, Vue inside them, that draw from a published library on a page built with
any tools or none: `<curlytail-widget>`, one widget, and `<curlytail-layout>`, items laid out by one of the library's
layouts. They know nothing of studios or installs: whoever defines them says where a library's index is (`indexFor`)
and where the styles are (`stylesheet`, an address with core's `style.css` and the kit's blocks' styles in it).

```ts
const options = {
  kit,
  context,
  indexFor: ({ library, channel }) => `https://studio.example.com/published/${library}/${channel}.json`,
  stylesheet: '/widgets.css',
}
defineWidgetElement(options)
defineLayoutElement(options)
```

```html
<curlytail-widget library="news" widget="pull-quote">
  <script type="application/json">
    { "id": "mayor", "quote": "Not on the green belt." }
  </script>
</curlytail-widget>
<curlytail-layout library="news" layout="front"></curlytail-layout>
```

| File                | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.ts`          | The entry: `defineWidgetElement` and `defineLayoutElement`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `pageElement.ts`    | `pageElementClass(…)`, what both are made of: its attributes (redrawn when one changes) and properties (redrawn when one's set, and taken over when a page set one before the element was defined); the JSON in its `<script type="application/json">` when the page sets none; an open shadow root, the page's inherited styles reset just inside it and the stylesheet linked in it (or `light`, drawn in the page, the stylesheet added to the page once); a Vue app mounted while it's on the page |
| `widgetElement.ts`  | `defineWidgetElement({ kit, context, indexFor, stylesheet, tag })`: `<curlytail-widget>` (or `tag`), its attributes `library`, `widget`, `channel` (`live` unless it says), `scheme` and `eager` (a first screen's: its pictures load at once and first), its properties `data` and `context` (else the one it was defined with)                                                                                                                                                                       |
| `WidgetView.vue`    | What it mounts: the widget named, or else the one its data matches, once it's loaded, as `part="widget"`                                                                                                                                                                                                                                                                                                                                                                                               |
| `layoutElement.ts`  | `defineLayoutElement(…)`: `<curlytail-layout>`, its attributes `library`, `layout`, `channel` and `scheme`, its properties `items` and `context`                                                                                                                                                                                                                                                                                                                                                       |
| `LayoutView.vue`    | What it mounts: the library's layout of that id (`loadLayouts`), its items placed to the element's own width and each widget loaded only once an item needs it, as `part="layout"`; one the library hasn't got is said in a sentence (`part="problem"`), never drawn                                                                                                                                                                                                                                   |
| `libraryLoaders.ts` | One library loader for each kit and index, made the first time it's asked for and shared by every element of either kind after; and the options both are checked for, a `[curlytail] …` sentence for one missing                                                                                                                                                                                                                                                                                       |
| `pageEvents.ts`     | `withPageEvents(kit, host)`: the kit with its guard and track telling the page first, as `curlytail-action` (cancelable: `preventDefault()` stops it) and `curlytail-track` events that leave the shadow root and bubble; `tellPage(host, event)`, a `curlytail-track` of its own, for what an element couldn't load (`type: 'error'`)                                                                                                                                                                 |
| `pageData.ts`       | `pageData(element)`: the JSON in an element's `<script type="application/json">`, or a sentence when it isn't JSON                                                                                                                                                                                                                                                                                                                                                                                     |

The shadow root is open: it hides nothing from the page's own scripts, and a closed one wouldn't keep a determined
script out. A page's rules don't reach inside, but `::part(widget)` and `::part(layout)` do, so a page places and themes
what's drawn (`curlytail-widget::part(widget) { --w-accent: … }`); a token set on the element itself only fills in one
the library leaves unset. With `light`, the page's styles reach it on purpose.

The stylesheet is linked, not fetched: one from another origin needs no CORS, and the browser reads an address once
however many elements link it. Their behaviour is checked in real browsers by `test/browser/widgetElement.spec.ts` and
`layoutElement.spec.ts`.
