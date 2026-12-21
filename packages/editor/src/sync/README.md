# editor/src/sync

A library's parts kept in step with the server. Each is pegboard's `useSynced` over the server's client
(`@curlytail/sdk`'s, or anything with the same functions).

| File            | What it keeps                                        |
| --------------- | ---------------------------------------------------- |
| `useLayouts.ts` | `useLayouts(client, library, { seed })`: its layouts |

The studio keeps a library's drafts, look and icons the same way (`studio/src/sync/`). Each is loaded once, and saved
a moment after each change.

- A burst of typing is one save. It's sent with the revision it was loaded at, so a save from an older copy is refused.
- A change still waiting is saved at once when the page is left or hidden.
- What went wrong is in `saveError` (with `retry()`) and `conflict`, for pegboard's `SaveProblem`.
- On a conflict the copy being edited is kept, and nothing more is saved over the other's.

**`useLayouts`.** A library that never had any layouts starts from `seed`. One emptied stays empty.
