# server/src/access

What a request let in may do.

| File             | What it is                                                                     |
| ---------------- | ------------------------------------------------------------------------------ |
| `access.ts`      | `accessOf(admitted)`, a request's `Access`, and `accessIn(access)`             |
| `check.ts`       | `checkRole(least, context)`: a request whose role is under `least` refused 403 |
| `libraryRole.ts` | A request's role in a library, and which libraries it sees                     |
| `who.ts`         | `Who`, a request as the admins' list or a share names it                       |

**`access.ts`.** The handler makes a request's `Access` from what its auth answered. That's the role and admin an auth
with roles gives, else a publisher and an admin, as before there were roles. `roles` is set only where the auth gave a
role. `accessIn(access)` throws for a route given none, such as one under `/published/`, rather than allow everything.

**`check.ts`.** Before a route answers, the handler holds the request to the least role the route was registered with.
A request with less is refused 403, with a sentence saying who can and what they are. Which role counts:

- In a library the route's path names (there, or in the trash), it's the role the library's sharing gives them. For a
  library not shared with them, the answer is 404.
- Anywhere else, it's their role across the studio.
- A path whose `:library` can't be a library's or a webview's id is answered 404, so a route reading it as it was sent
  never reaches past one.

**`libraryRole.ts`.**

- `roleIn(kept, access)` is a request's role in a library, the highest that `everyone` and its shares give.
- A library never shared is read as shared with nobody (`UNSHARED`), so only the admins see it.
- `sharedOnly` keeps those of a list shared with it.
- `librariesSeen` is the store's libraries shared with it. What answers across libraries lists them by it:
  `/api/libraries`, and a module's route through the server's `sharing` service.
- `sharedFirstWith` is who made a library, by their email or client, its first publisher.

**`who.ts`.** A `Who` is a request's email, groups and client. `names(said, who)` says whether an item names it.
