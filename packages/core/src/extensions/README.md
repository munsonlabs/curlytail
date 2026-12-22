# core/src/extensions

Kit extensions: blocks a library brings, built apart from the app, as a folder (a bundle) with an `extension.json`
naming its module and stylesheets. For a user: [Kit extensions](https://curlytail-docs.pages.dev/guide/guides/kit-extensions).

| File                  | What it does                                                                     |
| --------------------- | -------------------------------------------------------------------------------- |
| `addresses.ts`        | What an extension is and where it lives, and the limits on a bundle              |
| `bundle.ts`           | `extensionBundle(files)`: a build's files found as a bundle, and `bundleProblem` |
| `zip.ts`              | `unzipExtension(zip)` and `zipExtension(files)`: a bundle from a zip, and back   |
| `index.ts`            | The `./extensions` entry: the three above and their types                        |
| `loadExtension.ts`    | `loadExtension(folder)`: an extension's styles and module loaded into the page   |
| `elementComponent.ts` | `elementComponent(tag, props)`: a custom element drawn as a block                |
| `extensionBlocks.ts`  | `joinExtension(module, kit)`: the kit with the blocks a module exports           |
| `withExtensions.ts`   | `withModules` and `withExtensions`: a kit with each extension's blocks added     |

## Changing it

- **Only the first four files are free of Vue**, for the `./extensions` entry a server or a script runs. The rest draw.
- What a user or a file can get wrong (not a zip, no module, too big, a block that can't join the kit) is answered as a
  problem, never thrown. `bundleProblem` checks a bundle sent to be kept, as anything can send it.
- `unzipExtension` counts each file against the limits from what the zip says of it, before any is unpacked.
- `loadExtension` loads stylesheets first, each once, then shares the page's Vue and Curlytail (`shareModules`) before
  it imports the module.
- A block naming an `element` is wrapped by `elementComponent` once its module defines it. A list or an object prop is
  always set as a property.
- `withExtensions` leaves one that fails out with why, and the rest still join, in order. The library loader loads
  extensions only for a library that names them.
