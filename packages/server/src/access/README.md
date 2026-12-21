# server/src/access

What a request let in may do. The handler makes its `Access` from what its auth answered (`access.ts`): the role and
admin an auth with roles gives, else a publisher and an admin, as before there were roles; and, before a route answers,
holds the request to the least role the route was registered with (`check.ts`), refusing it 403 with a sentence saying
who can and what they are: in the library the route's path names (there, or in the trash), the role its access gives
them, a 404 for one it doesn't share with them; else their role across the studio. A library never shared is read as
shared with nobody (`UNSHARED`), so only the admins see it. What answers across libraries lists them by `librariesSeen`,
those the person may see: `/api/libraries`, and a module's route through the server's `sharing` service.

| File             | What it is                                                                                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `access.ts`      | `accessOf(admitted)`: a request's `Access`, `on` only where its auth gave a role; `accessIn(access)`, everything for a route given none                                                                                                 |
| `check.ts`       | `checkRole(least, context)`: a request whose role is under `least` refused, 403 in a sentence                                                                                                                                           |
| `libraryRole.ts` | `roleIn(kept, access)`, a request's role in a library, the highest everyone's and its shares give; `sharedOnly`, those of a list shared with it; `librariesSeen`, the store's libraries shared with it; `sharedFirstWith`, who made one |
| `who.ts`         | `Who`, a request as the admins' list or a share names it (its email, groups and client), and `names(said, who)`, whether an item names it                                                                                               |
