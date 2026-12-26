# server/src/types

The server's shared types.

- **What a host gives the handler:** `Storage`, `Auth`, `Env` and `ServerHost`. An `Auth` answers whether a
  request may come in, or `SignedIn`: the person it came in as, and their role.
- **What a route is given:** `Access`, what its request may do.
- **What the handler answers with:** `Handler`, `Route` (with the least role it needs) and `RouteAnswer`.
- **A module's server part:** `ServerModule`, with its router, the services it reaches and its own store
  (`ModuleRouter`, the sdk's `ModuleServices`, `OwnStore`).
