# newsroom/src/desk

| File               | What it is                                                                      |
| ------------------ | ------------------------------------------------------------------------------- |
| `WidgetPanel.vue`  | `<CurlytailEditor>` alone, in Simple mode with visual editing, and its own Save |
| `libraryDrafts.ts` | `useLibraryDrafts(client, library)`: the drafts read, and saved only on Save    |

**`WidgetPanel.vue`** opens on one widget, with the library's others for the components it's made of. Its kit and
samples are the app's own (`example-kit`), and it reads through a pretend native side, as the studio's entry gives it.
A library not made yet says so, with a link to the studio.
