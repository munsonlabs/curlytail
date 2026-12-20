# server/src/types

What a host gives the handler: `Storage`, `Auth` (answering whether a request may in, or `SignedIn`, the person it came
in as and its role), `Settings` (its `env`) and `Host`; what a route is given, `Access`, what its request may do; what
the handler answers with: `Handler`, `Route` (with the least role it needs) and `RouteAnswer`; and a module's server part, `ServerModule`, with its router, context and store
(`ModuleRouter`, `ModuleContext`, `OwnStore`). The shapes the store keeps (`Library`, `Snapshot`, `Fonts`, …) are the
sdk's (`@curlytail/sdk/api`), named again here.
