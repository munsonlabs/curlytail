# server/src/access

What a request let in may do. The handler makes its `Access` from what its auth answered (`access.ts`): the role and
admin an auth with roles gives, else a publisher and an admin, as before there were roles; and, before a route answers,
holds the request to the least role the route was registered with (`check.ts`), refusing it 403 with a sentence saying
who can and what they are.

| File        | What it is                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `access.ts` | `accessOf(admitted)`: a request's `Access`, `on` only where its auth gave a role                                               |
| `check.ts`  | `checkRole(least, context)`: a request whose role is under `least` refused, 403 in a sentence                                  |
| `who.ts`    | `Who`, a request as the admins' list names it (its email, groups and client), and `names(said, who)`, whether an item names it |
