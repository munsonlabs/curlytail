# core/src/element

`@curlytail/core/element`: custom elements, Vue inside them, that draw from a published library on a page built with
any tools or none. `<curlytail-widget>` draws one widget, and `<curlytail-layout>` draws items laid out by one of the
library's layouts. They know nothing of studios or installs. Whoever defines them says where a library's index is
(`indexFor`) and where the styles are (`stylesheet`, an address with core's `style.css` and the kit's blocks' styles in
it).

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

| File                | What it does                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `index.ts`          | The entry: `defineWidgetElement` and `defineLayoutElement`                               |
| `pageElement.ts`    | `pageElementClass(…)`, what both elements are made of                                    |
| `widgetElement.ts`  | `defineWidgetElement({ kit, context, indexFor, stylesheet, tag })`: `<curlytail-widget>` |
| `WidgetView.vue`    | What it mounts: the widget named, or else the one its data matches, as `part="widget"`   |
| `layoutElement.ts`  | `defineLayoutElement(…)`: `<curlytail-layout>`                                           |
| `LayoutView.vue`    | What it mounts: the library's layout of that id, its items placed, as `part="layout"`    |
| `libraryLoaders.ts` | One library loader for each kit and index, and the options both are checked for          |
| `pageEvents.ts`     | `withPageEvents(kit, host)`: the kit's guard and track telling the page first            |
| `pageData.ts`       | `pageData(element)`: the JSON in an element's `<script type="application/json">`         |

**`pageElement.ts`.**

- Its attributes redraw it when one changes. Its properties redraw it when one's set, and are taken over when a page set
  one before the element was defined.
- It reads the JSON in its `<script type="application/json">` when the page sets none.
- It draws in an open shadow root, with the page's inherited styles reset just inside it and the stylesheet linked in
  it. With `light`, it draws in the page instead, and the stylesheet is added to the page once.
- A Vue app is mounted while it's on the page.

**`widgetElement.ts`.** The tag is `tag`, if given. Its attributes are `library`, `widget`, `channel` (`live` unless it
says), `scheme` and `eager`. `eager` is for a first screen's widget: its pictures load at once and first. Its properties
are `data` and `context` (else the one it was defined with). `WidgetView.vue` draws the widget once it's loaded.

**`layoutElement.ts`.** Its attributes are `library`, `layout`, `channel` and `scheme`, and its properties `items` and
`context`.

**`LayoutView.vue`** finds the layout with `loadLayouts`. Its items are placed to the element's own width, and each
widget is loaded only once an item needs it. A layout the library hasn't got is said in a sentence (`part="problem"`),
never drawn.

**`libraryLoaders.ts`.** A loader is made the first time it's asked for, and shared by every element of either kind
after. A missing option is a `[curlytail] …` sentence.

**`pageEvents.ts`.** The guard and track tell the page as `curlytail-action` and `curlytail-track` events, which leave
the shadow root and bubble. `curlytail-action` is cancelable: `preventDefault()` stops it. `tellPage(host, event)` sends
a `curlytail-track` of its own, for what an element couldn't load (`type: 'error'`).

**`pageData.ts`** answers a sentence when the JSON isn't JSON.

The shadow root is open: it hides nothing from the page's own scripts, and a closed one wouldn't keep a determined
script out. A page's rules don't reach inside, but `::part(widget)` and `::part(layout)` do, so a page places and themes
what's drawn (`curlytail-widget::part(widget) { --w-accent: … }`). A token set on the element itself only fills in one
the library leaves unset. With `light`, the page's styles reach it on purpose.

The stylesheet is linked, not fetched. One from another origin needs no CORS, and the browser reads an address once
however many elements link it. Their behaviour is checked in real browsers by `test/browser/widgetElement.spec.ts` and
`layoutElement.spec.ts`.
