# example-kit

The example app's Curlytail kit, on the app's own bridge: what its widgets read, run and draw with, and the widgets,
components and layouts a new library starts with, as JSON.

| Entry       | What it is                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| `.`         | `exampleKit`, `widgets` (with the library's components), `layouts`, `samples` and `editions`           |
| `./studio`  | The studio entry: `defineStudioEntry` with the kit, its samples, widgets, layouts and its two webviews |
| `./article` | The article page's webview: `articleWebview`, its widgets, samples and layouts                         |
| `./clips`   | The clips' webview: `clipsWebview`, its widgets and samples, and `clipChoicesOf`                       |
| `./samples` | `samples` and `editions` alone, with nothing that draws, for the app's config to serve                 |

How a kit is made: [Kits and sources](https://curlytail-docs.pages.dev/core/concepts/kits-and-sources).

## Changing it

- The kit is where Curlytail meets what the app already has. A widget's context is the app's bridge
  (`example-bridge`) as it is, and the sources read a story the way the app has it (`kind`, `headline`, `locked`).
- Nothing in the app changes to fit Curlytail. Curlytail's half is drawing JSON with the kit, so the widgets and
  layouts are edited and published without a release of the app.
- The example app's `curlytail()` plugin builds `./studio` into its install, where a studio loads it from. Its context is the
  development bridge with the samples and editions.
- `npx vp test` holds each widget and layout to the kit, a widget to each kind of story and a sample to each widget,
  and `src/supports/` to what each kit can draw.
