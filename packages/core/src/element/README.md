# core/src/element

`@curlytail/core/element`: `<curlytail-widget>` and `<curlytail-layout>`, custom elements with Vue inside that draw a
published library on a page built with any tools or none. For a user:
[A page with no Vue](https://curlytail-docs.pages.dev/guide/getting-started/installing#a-page-with-no-vue).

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

## Changing it

- They know nothing of studios or installs. Whoever defines them says where a library's index is (`indexFor`) and where
  the styles are (`stylesheet`). A missing option is a `[curlytail] …` sentence.
- **The shadow root is open**: a closed one hides nothing from a determined script. A page's rules reach in only
  through `::part(widget)` and `::part(layout)`. With `light`, it draws in the page, the page's styles reaching it.
- The stylesheet is linked, not fetched, so one from another origin needs no CORS and is read once however many
  elements link it.
- A property set before the element was defined is taken over. A Vue app is mounted only while it's on the page.
- A library's fonts are linked in the page's head as its `library` attribute is set, never while drawing, so drawing
  again as its data changes doesn't look through the page's links.
- A library loader is made the first time it's asked for, and shared by every element of either kind after.
- `curlytail-action` is cancelable and leaves the shadow root. A layout the library hasn't got is said in a sentence
  (`part="problem"`), never drawn.
- They're checked in real browsers by `test/browser/widgetElement.spec.ts` and `layoutElement.spec.ts`.
