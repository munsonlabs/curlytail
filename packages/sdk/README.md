<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/sdk.svg" width="176" height="176" alt="Curlytail SDK">

# @curlytail/sdk

</div>

Curlytail without a screen: the server's paths and what its routes answer with, then its client, checking a kit or a
widget, and the `curlytail` command.

```bash
npm install https://pkg.pr.new/munsonlabs/curlytail/@curlytail/core@main https://pkg.pr.new/munsonlabs/curlytail/@curlytail/sdk@main
```

The command, the client, the checks and every name each entry exports: in the docs,
[SDK](https://curlytail-docs.pages.dev/sdk/getting-started/introduction).

## Changing it

It's part of the foundation, so it knows the server's own paths, never a module's.

- Nothing in `./api`, `./server`, `./login`, `./oidc` or `./addresses` imports anything but each other and `jose`, on
  web standards alone. So a browser, Node or a Worker runs them alike.
- `./client` imports only core's `./editing`, to bring drafts up to the version this Curlytail reads, and with it Vue,
  core's peer. `./checks` imports core's `./editing` too.
- `SERVER_ROUTES` is the server's routes as data, each with the least role it needs. The server's test holds it to
  what the server registers.
- The docs' API pages are held to every entry: `npm run check:api`, in the `docs` branch's `apps/docs`, fails until a
  name added to one is listed, linked to the file that declares it.
- `bin/curlytail.js` runs `src/command/` through Vite where there's source, so a change runs with nothing built.
