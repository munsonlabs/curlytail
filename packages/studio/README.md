# @curlytail/studio

The whole studio as an app: its libraries, its settings, and the modules it's given.

## Entries

| Entry | What it is                                                                                                                        |
| ----- | --------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `createHost(options)`, the studio's context for every page and module part (`useHost()`, `@curlytail/editor/host`); `HostOptions` |

## The host's context

`createHost({ server, headers, modules, app, name, mark, paw, feedUrl, samplesHeaders, router })` makes what every
page and part reaches with `useHost()`:

- `client`, the server's (`@curlytail/sdk/client`, at `server`, this page's own by default, sending `headers`);
  `libraries` and `refreshLibraries()` (one read at a time, however many ask), `libraryName(id)`, and `origin()`.
- `app`, the one built in (`app`, or its studio entry as `() => import(…)`), read by `readApp()` as the `app`
  service's `load()` runs, the two at once; `appOf(library)`,
  a library's own where a module gives it one (the `app` service), else the one built in; `appWaiting` and
  `appProblemOf`.
- `workspaceFor(library)`, made once: what a library is edited with, its kit with its own blocks (the `extensions`
  service's, where there is one), its widgets and layouts from the app's template, its samples (kept with it on the
  server, else the app's, its feeds loaded) and their helpers (`sampleKey`, `kitSamples`, `layoutSamples`,
  `setSamples`, always there), its look, and `savePreview()`. A library that's a module's (a webview's) is that
  module's `workspaceFor(id)`, carrying its `owner`, `title`, `group`, `switcher()`, `keptParts` and `page`. Nothing
  before its app is in.
- `settings`, the studio's own by part: `part(name)` and `savePart(name, value)`, a module's own under its name;
  `addressOf(name)` and `feedAddress()`.
- `branding`: `name`, `mark` and `paw`, the settings', else the app's, else what it's given, else Curlytail's; a mark
  `null` while it isn't known which, drawn as the one this browser drew last.
- `fonts` and `images`, each library's uploads: `fonts.familiesOf(library)` and `stylesheetsOf(library)`,
  `images.of(library)`.
- `feedFor(library, channel, feed)`, the app's page on a library (`{studio}` in its address this studio's), its
  preview's files saved as it's asked for; `phoneFor(library)`, the phone it's shown on, saving nothing.
- `service(name)` and `servicesWith(name)`; `partsAt(place)` and `partsReady(place)`; `go(to)` and `openLibrary()`, by the `router`; and
  `pluginsFor(context)`, what each module adds to the editor.

It never grows a key per module: what's a module's is a service. Each module's `provides(host)` is made first, then
each `setup(host)`, so what one asks of another doesn't depend on the order they're listed in.
