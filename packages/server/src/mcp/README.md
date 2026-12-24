# server/src/mcp

An agent's connection to the API over MCP, and where a client signs in for its token.

| File                   | What it is                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `mcpRoutes.ts`         | `mcpRoutes(router, modules, services)`: `/mcp` and `/mcp/<library>`, every module's tools    |
| `protectedResource.ts` | `/.well-known/oauth-protected-resource`: the auth's issuer, for the address asked (RFC 9728) |

- The tools are made for each request that lists or calls one, so each is the person's own. Connecting, or a ping,
  reaches no library's app. Each module's get its own store and the request's role where it is (`roleHere`), as its
  routes do.
- `/mcp/<library>` takes only a library that's here, by its id (`knownLibrary`), as every library route does. Any
  other name would be let in at the person's role across the studio.
- A tool holds itself to the role it needs: the route lets in a viewer, as listing tools changes nothing.
- Each module's tools get the API's `origin` as the request reached it, so an address a tool answers (an image's) is
  whole.
- The resource it names is the address it was asked of, the API's origin at the root. A 401 points to the metadata for
  the path asked, as RFC 9728 has a client use only metadata whose resource is the address it asked.
- A connector then asks the provider for a token for that address (RFC 8707's `resource`). The API takes a token for
  `OIDC_AUDIENCE` or any address under it, so a provider may make that address the token's audience.
