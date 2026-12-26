# core/src/extensions

Kit extensions: blocks a library brings, built apart from the app, as a folder (a bundle) with an `extension.json`
naming its module and stylesheets. For a user: [Kit extensions](https://curlytail-docs.pages.dev/guide/guides/kit-extensions).

| File                  | What it does                                                                   |
| --------------------- | ------------------------------------------------------------------------------ |
| `addresses.ts`        | What an extension is and where it lives, and the limits on a bundle            |
| `index.ts`            | The `./extensions` entry: `addresses.ts`, and the manifest's type              |
| `loadExtension.ts`    | `loadExtension(folder)`: an extension's styles and module loaded into the page |
| `elementComponent.ts` | `elementComponent(tag, props)`: a custom element drawn as a block              |
| `extensionBlocks.ts`  | `joinExtension(module, kit)`: the kit with the blocks a module exports         |
| `withExtensions.ts`   | `withModules` and `withExtensions`: a kit with each extension's blocks added   |

## Changing it

- **Only the first two files are free of Vue**, for the `./extensions` entry a server or a script runs. The rest draw.
- Zipping an extension and checking one sent to be kept are tooling, so they're `@curlytail/sdk/extensions`', and an
  app never installs a zip library.
- What a user or a file can get wrong (a block that can't join the kit, a module that won't load) is answered as a
  problem, never thrown.
- `loadExtension` loads stylesheets first, each once, then shares the page's Vue and Curlytail (`shareModules`) before
  it imports the module.
- A block naming an `element` is wrapped by `elementComponent` once its module defines it. A list or an object prop is
  always set as a property.
- `withExtensions` leaves one that fails out with why, and the rest still join, in order. The library loader loads
  extensions only for a library that names them.
