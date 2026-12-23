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

- **One change at a time.** Changes run through one queue, and each also holds `.change-lock` where storage locks, so
  they take turns across processes too. R2 and S3 keep it as a lease written on a condition, a folder as a lock file.
- **Revisions.** Drafts, look and layouts each have one. A save from an older copy is refused 409, never written over.
- **History.** Every save snapshots all three, the newest 50 kept. Restoring one saves it as a snapshot of its own.
- **The trash.** A deleted library is kept 30 days with what it published. Nothing runs on a timer: what's older goes
  whenever the trash is read or added to.
- **Uploads** are checked by ending, size and first bytes, and kept under a fingerprint, so apps cache them for good.

## Locks

Each auth is a function of the request and its host's `env`, asked of every request but `/published/` and `/api/health`.

- A setting is a value or a function of `env`, as a Worker gets its settings with each request. Unset, nobody's let in.
- An auth that knows who's asking answers `{ person }`, handed to every route (a module's too) as `context.person`.
  `oidc()` records the claim `person` names (`email` by default), never `sub`, so a new provider records the same.
- A refusal is 401 asking for what the lock wants, or 403 from a lock with nothing to ask (`localOnly`).
- A `POST` that doesn't say it's JSON is answered 415, so another site's form can't change anything.

### Roles

- Each route names the least role it needs: a viewer for a `GET`, else an editor unless it says more. The sdk's
  `SERVER_ROUTES` lists each, and a test holds the routes to it. A module's route says it the same way.
- `admins` are admins whatever their token says, so a studio is never left without one. With no roles set, everyone
  let in is a publisher and an admin.
- Less than a route needs is refused 403 with a sentence saying who can (`Only a publisher can do this: you’re an
  editor.`).

### Sharing a library

- A library's access is kept with it (`libraries/<id>/access.json`), so it goes to the trash and back with it.
- A person's role in a library is the highest of `everyone`'s and of each share naming them. An admin publishes every one.
- A route with `:library` in its path is held to that role, and answers 404 for a library not shared with them.
- A library made before roles has no access kept, and reads as shared with nobody until an admin shares it.
- `PUT …/access` is refused when it would leave nobody to publish the library.

## The handler

- `fetch(request, { storage, env })` answers `undefined` for a path that isn't `/api/` or `/published/`. Each host
  answers that with a 404.
- `/published/` is open to any site (CORS `*`). `/api/` answers CORS only to the studio's `origins`.
- A body is read only up to `bodyLimit` (10 MB) by `src/wire/`, and one over it is answered 413 before any route reads it.
- A `ServerError` answers its status with `{ error }`. Anything else is logged and answers 500, never its stack.
- Every path is written once, in the sdk's `PATHS`, which the client shares. `routes()` lists them as registered.

## Modules

`createHandler({ modules })` mounts each module's server part once.

- Its `routes` answer under `/api/<name>/`, behind the lock, and what it `published` under `/published/`, open.
- A name must be lowercase letters, digits and dashes, not one the server answers itself, and not taken twice.
- Each route gets the module's own store (`moduleStore`), kept to its own folders. It can't name another module's.
- A module reaches another only by `service(name)`, resolved once, and nothing when that module's left out.
  `provides(own)` gives a service its own module's store for the caller's request. What one asks of another is typed
  once, in the sdk's `./server` (`BuildsServerContract`…).
- `sharing` is the server's own service: the libraries a person may see. A module store lists no library, so a route
  answering across libraries lists them by it. A module that provides `sharing` throws.

## The API on Node

- `serveApi` won't start without an `auth`. It refuses a request naming this machine as its host from anywhere else,
  as the dev server does. Behind a proxy on this machine, every request comes from this machine, so `localOnly` is no
  lock there.
- `curlytailServer` is the dev server's: `localOnly` unless given another auth, over `fileStorage(folder)`. A request
  naming this machine as its host from anywhere else is refused, so Vite served to the network isn't open.
- A body is read only as the handler reads it, so one over the limit is never held whole.

## As a Worker

What's published goes through the edge's cache (`src/cache/`), so readers keep their widgets when the bucket fails:

- a file that never changes (sent `immutable`) is served from the edge without reading the bucket;
- any other is read fresh each time, its last good answer kept a week and served only when reading fails;
- a 404 is never kept, nor anything under `/api/`.
