# @curlytail/pegboard/json

A JSON editor in CodeMirror, its issues underlined at the object they're about, and the document behind it, edited two
ways with one undo. How to use it: [JSON editor, in depth](https://curlytail-pegboard.pages.dev/#/json-guide), in the
playground.

| File                                            | What it is                                                                                     |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `index.ts`                                      | The entry                                                                                      |
| `components/JsonEditor/`                        | The editor: highlighted, folded by its brackets, with its own undo                             |
| `components/JsonEditor/scripts/editorTheme.ts`  | Its colours, the JSON's and the editor's around it                                             |
| `components/JsonEditor/scripts/locateInJson.ts` | Where an object's `"id": …` is in the text, for an issue and `reveal(id)`                      |
| `scripts/useEditableDocument.ts`                | One document edited by an app's controls and by typing, with undo across both                  |
| `scripts/documentHistory.ts`                    | The undo it keeps, over whole documents, a burst recorded once, with what a step changed aside |

Its types are in `src/types/json.ts`, each taking the document's type (`JsonDocument`, `unknown`, when it isn't given).

## Changing it

- It's an entry of its own so nothing else in pegboard brings CodeMirror with it. Keep it that way.
- The document is kept apart from the editor: a studio edits a widget with it, and a layout editor a layout.
- A change to `v-model` from outside replaces the text, keeping the cursor, and stays out of the editor's own undo.
- `text` follows the document except while it's being typed, so the cursor stays.
- Its colours are Nuxt UI's CSS variables (`--ui-*`) with fallbacks for a page without them. The gutter is on
  `--ui-bg`, so a line scrolled sideways passes under its numbers.
