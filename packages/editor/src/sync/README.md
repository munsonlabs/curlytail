# editor/src/sync

A library's parts kept in step with the server. Each is pegboard's `useSynced` over the server's client
(`@curlytail/sdk`'s, or anything with the same functions). How it loads and saves is on the playground's
[Saving](https://curlytail-pegboard.pages.dev/#/saving) page.

| File            | What it keeps                                        |
| --------------- | ---------------------------------------------------- |
| `useLayouts.ts` | `useLayouts(client, library, { seed })`: its layouts |

The studio keeps a library's drafts, look and icons the same way (`studio/src/sync/`).

**`useLayouts`.** A library that never had any layouts starts from `seed`. One emptied stays empty.
