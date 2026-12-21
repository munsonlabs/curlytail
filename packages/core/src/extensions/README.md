# core/src/extensions

Kit extensions: blocks a library brings, built apart from the app. An extension is a folder (a **bundle**) with an
`extension.json` naming its module and its stylesheets. It's at an address, or kept with the library beside what it
publishes (`extensions/<name>.<fingerprint>/`). `@curlytail/core/extensions` finds and checks one, and zips or unzips it
for uploading. It has nothing of Vue, so a server or a script can run it as well as a page.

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

**`addresses.ts`.**

- `isExtensionAddress`: https, or http on this machine.
- `isExtension`: a folder's address, or a kept copy's path.
- `extensionsOf`: a library's extensions, each once, `MOST_EXTENSIONS` at most.
- `isModuleAddress`: a dev server's module, a dev link while one's made.
- `extensionName` and `isExtensionId`: what a kept copy is called, its name and a fingerprint.
- `extensionFileType`: a file a page loads inside the folder, by its ending.
- `manifestOf`: what an `extension.json` says.
- The limits on a bundle's size and files: `MAX_EXTENSION_BYTES` and `MOST_EXTENSION_FILES`.

**`bundle.ts`.** `extensionBundle` takes a build's files (`{ path: bytes }`) and answers
`{ bundle: { files, manifest, size } }`, or `{ problem }`, a sentence. The files are taken out of the folder they were
zipped in, and only what a page loads is kept. Its module is the one its `extension.json` names, else its
`package.json`'s, `index.js` or its only script. `bundleProblem(files, manifest)` says what's wrong with one sent to be
kept, as anything can send it.

**`zip.ts`.** `unzipExtension` counts each file against the limits from what the zip says of it, before any is unpacked.
A Mac's `__MACOSX` and dotfiles are left out. `zipExtension` zips files, text or bytes.

**`loadExtension.ts`.**

- `loadExtension` reads its `extension.json`. It adds its stylesheets to the page and loads them first, each once,
  marked `data-curlytail-extension` with its folder. Then it imports its module, sharing the page's Vue and Curlytail
  with it first (`shareModules`).
- `importModule(url)` imports a module as it is, a dev link's.
- `showExtensionStyles(folders)` turns on only those extensions' stylesheets, and the rest off.

**`elementComponent.ts`.** The element is a web component made with anything. Its props are set on it, a list or an
object always as a property, and it's drawn as a block.

**`extensionBlocks.ts`.** A module exports its blocks as its default or by name (`{ blocks }`). A block naming an
`element` is wrapped by `elementComponent` once its module defines it. It gets a `curlytail` property, the widget's
handle, when it asks for one (`handle: true`). `joinExtension` answers the kit and the blocks' types, or the sentence why
not:

- a block that isn't one (`blockProblem`);
- one the kit has already;
- a token of one's the kit can't take.

**`withExtensions.ts`.** Both are exported from `./editing`.

- `withModules(kit, urls, load)` adds each module's blocks in order, and leaves one that fails out with why.
- `withExtensions(kit, extensions, { load, base })` loads each at once (`loadExtension`; a kept copy's path is from
  `base`, the library's own folder) and adds them in order. It answers `{ kit, added, failed }`: one that fails is left
  out with why, and the rest still join.
- The library loader loads extensions only for a library that names them.

What a user or a file can get wrong (not a zip, no module, too big, a block that can't join the kit) is answered as a
problem, never thrown. Only the first four files are free of Vue, for the `./extensions` entry; the rest draw.
