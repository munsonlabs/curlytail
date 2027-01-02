# apps/example/packages

What the example's apps are built from: each a package they import by name, none of them run on its own.

| Folder        | What it is                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `kit/`        | `example-kit`, the app's Curlytail kit: its sources, blocks, look, widgets, samples and webviews |
| `bridge/`     | `example-bridge`, the app's bridge to its native side, which the kit's sources read through      |
| `extensions/` | Four kit extensions, each built apart and added by a library without a release of the app        |
