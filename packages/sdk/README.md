<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/sdk.svg" width="176" height="176" alt="Curlytail SDK">

# @curlytail/sdk

</div>

Curlytail without a screen: the server's paths and answers, its client, checking a kit or a widget, and the
`curlytail` command. In the docs: [SDK](https://curlytail-docs.pages.dev/sdk/getting-started/introduction).

| Entry            | What it is                                                                               |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `./api`          | The server's own paths and routes as data, and the shapes its routes answer with         |
| `./server`       | What the server and each module's server part answer a request with                      |
| `./login`        | `serverHeaders()`, what a script sends a server behind its sign-in, from its environment |
| `./client`       | `createClient`, a studio's server as plain functions                                     |
| `./checks`       | A kit described for a model writing widgets, and a widget's problems said                |
| `./addresses`    | Website addresses and hosts, and fetching only from a public one                         |
| `./oidc`         | Tokens from any OIDC provider, checked or got by client credentials                      |
| `./oidc/standin` | An OIDC issuer in memory, for tests and a dev server                                     |
| `./mcp`          | An MCP server's answers to an agent, tools only, on stdio or over HTTP                   |
| `./command`      | The `curlytail` command as a function, and `importLibraries`                             |
| `./extensions`   | A kit extension zipped for uploading, and one sent to be kept checked                    |

## Changing it

It's part of the foundation, so it knows the server's own paths, never a module's.

- `./extensions` imports core's `./extensions` and `./definitions`, and `fflate`, never Vue.
- Nothing in `./api`, `./server`, `./login`, `./oidc` or `./addresses` imports anything but each other and `jose`, on
  web standards alone. So a browser, Node or a Worker runs them alike. `./server` names core's types, with
  `import type`, which is gone as it runs.
- `./client` imports only core's `./editing`, to bring drafts up to the version this Curlytail reads (and with it Vue,
  core's peer), and core's `./definitions`, for `isRecord`. `./checks` imports core's `./editing` too.
- `SERVER_ROUTES` is the server's routes as data, each with the least role it needs. The server's test holds it to
  what the server registers.
- `npm run check:api`, in `apps/docs`, fails until a name added to an entry is on its API page.
- `bin/curlytail.js` runs `src/command/` through Vite where there's source, so a change runs with nothing built.
