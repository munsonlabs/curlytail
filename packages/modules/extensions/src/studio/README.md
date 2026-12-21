# extensions/src/studio

The module's studio part.

| File                   | What it is                                                                                                                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `service.ts`           | `extensionsService(host)`: `forLibrary(library, kit)`, made once a library and kit, its dev links followed; `keptPaths`; `refresh`; and only the open library's styles on the page                              |
| `libraryExtensions.ts` | `useLibraryExtensions`: a library's kept copies and dev links added to a kit, each with what it added or why not, added and taken off; `addedBlocks`, what they can draw, by type                               |
| `followDevLinks.ts`    | `followDevLinks`: each dev link's module read every couple of seconds while the page is in view, and loaded again once it's another build                                                                       |
| `ExtensionsPage.vue`   | The Extensions page: its cards (pegboard's `CardGrid`), adding one, what readers download for them, the example, and the Ask box where a module gives one                                                       |
| `ExtensionCard.vue`    | One extension, pegboard's `PreviewCard` opening nothing (`plain`): its blocks drawn as they default, what's in it, where it came from, whether it loaded, reload, and Take it off asked twice (`ConfirmButton`) |
| `ExtensionAdd.vue`     | Adding one: a zip chosen or dropped (pegboard's `FileDrop`), or an address                                                                                                                                      |
| `extensionCard.ts`     | What a card says: `contentsOf`, `sourceOf`, `totalOf` and `HEAVY_EXTENSIONS`, `blockPreview`, and `zipAmong`, the zip among files dropped                                                                       |
| `extensionExample.ts`  | `EXAMPLE_FILES` and `downloadExample`: a web component in one file, and its README, as a zip to start from                                                                                                      |
