# extensions/src/studio

The module's studio part.

| File                   | What it is                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `service.ts`           | `extensionsService(host)`: `forLibrary(library, kit)`, `keptPaths` and `refresh`                           |
| `libraryExtensions.ts` | `useLibraryExtensions`: a library's extensions added to a kit; `addedBlocks`, what they can draw           |
| `followDevLinks.ts`    | `followDevLinks`: each dev link's module loaded again once it's another build                              |
| `ExtensionsPage.vue`   | The Extensions page: its cards, adding one, what readers download for them, and the example                |
| `ExtensionCard.vue`    | One extension, as pegboard's `PreviewCard` opening nothing (`plain`)                                       |
| `ExtensionAdd.vue`     | Adding one: a zip chosen or dropped (pegboard's `FileDrop`), or an address                                 |
| `extensionCard.ts`     | What a card says: `contentsOf`, `sourceOf`, `totalOf`, `HEAVY_EXTENSIONS`, `blockPreview` and `zipAmong`   |
| `extensionExample.ts`  | `EXAMPLE_FILES` and `downloadExample`: a web component in one file, and its README, as a zip to start from |

**`service.ts`.** `forLibrary` is made once a library and kit, and follows its dev links. Only the open library's
styles are on the page.

**`libraryExtensions.ts`.** A library's kept copies and dev links are added to a kit, each with what it added or why
not. They can be added and taken off. `addedBlocks` is what they can draw, by type.

**`followDevLinks.ts`** reads each dev link's module every couple of seconds while the page is in view.

**`ExtensionsPage.vue`** lays its cards out in pegboard's `CardGrid`. A module can give it an Ask box, told
`cantChange`. For whoever can't add or take one off (`host.access.whyNotCall`, by `EXTENSIONS_PATHS`), what would is off,
saying who can.

**`ExtensionCard.vue`** draws its blocks as they default, and says what's in it, where it came from and whether it
loaded. It has a reload, and Take it off, asked twice (`ConfirmButton`). Each is off through `DisabledReason`, with
`cantReload` and `cantRemove`.

**`ExtensionAdd.vue`.** With `cantAdd`, it's off, and the drop says who can.

**`extensionCard.ts`.** `zipAmong` finds the zip among the files dropped.
