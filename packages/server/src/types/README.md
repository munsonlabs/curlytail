# server/src/types

What a host gives the handler: `Storage`, `Auth`, `Settings` (its `env`) and `Host`; what the handler answers with:
`Handler`, `Route` and `RouteAnswer`; and a module's server part, `ServerModule`, with its router, context and store
(`ModuleRouter`, `ModuleContext`, `OwnStore`). The shapes the store keeps (`Library`, `Snapshot`, `Fonts`, …) are the
sdk's (`@curlytail/sdk/api`), named again here.
