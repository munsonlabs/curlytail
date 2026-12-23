<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/server.svg" width="176" height="176" alt="Curlytail Server">

# @curlytail/server

</div>

The studio's server: its API and what's published, behind its auth, on any host.

In the docs: [Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio),
[People and roles](https://curlytail-docs.pages.dev/guide/guides/people-and-roles) and
[its API](https://curlytail-docs.pages.dev/studio-package/api/server).

## Entries

It's published inside [`@curlytail/studio`](../studio): `.` and `./cloudflare` are `@curlytail/studio/server`, and
`./node` is `@curlytail/studio/server/node`.

| Entry          | What it is                                                                     |
| -------------- | ------------------------------------------------------------------------------ |
| `.`            | `createHandler`, the server's routes and each module's, knowing no host        |
| `./node`       | The server in Vite's dev server, or on any Node host or container (`serveApi`) |
| `./cloudflare` | `cloudflareWorker`, the server as a Worker over R2, signed in by OIDC          |

The server knows no host. Where it runs gives it a **Storage** for each request and an **auth** that says whether a
request may come in. The studio's page is static files on any host, never served by the server.

## Storage

- A Storage is six functions: `read`, `write`, `readBytes`, `writeBytes`, `list` (every key under a folder, in order)
  and `remove` (a key, or a folder with everything under it). Storage that many processes share may add `lock(key)`.
- A key with nothing there reads as `undefined`. A key that's empty or has `.` or `..` in it is a mistake, and throws.
- `fileStorage`, `r2Storage` and `s3Storage` each list through every page of their answers, and one contract test
  (`test/storage.spec.ts`) runs against them all.

## The code

[`src/README.md`](src/README.md) maps the folders, and each folder's README says how its part works. Two rules hold
across them all:

- Every path is written once, in the sdk's `PATHS`, which the client shares.
- Each route names the least role it needs, in the sdk's `SERVER_ROUTES` too, and a test holds the routes to it.
