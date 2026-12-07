# composables

The document a `JsonEditor` edits, kept apart from the editor:

- `useEditableDocument.ts`: one JSON document edited by an app's controls and by typing its JSON, with undo across both.
- `useHistory.ts`: the undo it keeps, over whole documents, which a page can use alone for any document.
