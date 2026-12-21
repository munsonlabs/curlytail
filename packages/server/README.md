<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/server.svg" width="176" height="176" alt="Curlytail Server">

# @curlytail/server

</div>

The studio's server: its API and what's published, behind its auth, on any host.

The server knows no host. Where it runs gives it a **Storage** for each request, where what's published is kept. It's
also given an **auth**, which says whether a request may come in. `./cloudflare` runs it as a Worker over R2, letting in
its OIDC provider's tokens. `./node` runs it in Vite's dev server, or on any Node host or container. The studio's page is
static files, served from any static host, never by the server.

## Entries

| Entry          | What it is                                                                     |
| -------------- | ------------------------------------------------------------------------------ |
| `.`            | `createHandler`, the server's routes and each module's, knowing no host        |
| `./node`       | The server in Vite's dev server, or on any Node host or container (`serveApi`) |
| `./cloudflare` | `cloudflareWorker`, the server as a Worker over R2, signed in by OIDC          |

- `.` has `createHandler({ auth, origins, modules, bodyLimit })`, a `fetch` handler. It also has the auths (`oidc`,
  `oidcFromEnv`, `localOnly`, `anyOf`), `ServerError`, `inFolder`, `s3Storage` and the types of a server module.
- `./node` has `curlytailServer({ folder, modules })`, the server in Vite's dev server over files, and
  `serveApi({ storage, auth })`, the API and what's published on any Node host or container. It also has
  `toNodeMiddleware`, `fileStorage` and `localOnly`.
- `./cloudflare` has `cloudflareWorker({ modules, folder, origins, edgeCache })` and `r2Storage`. Its modules are mounted
  once an isolate, and what's published goes through the edge's cache.

## Storage

Everything the server keeps goes through a **Storage** of six functions:

- `read(key)` and `write(key, text)`, for text;
- `readBytes(key)` and `writeBytes(key, bytes, type)`, for a file that isn't text (a font, a picture);
- `list(folder)`, every key under a folder however deep, in order;
- `remove(key)`, a key, or a folder with everything under it.

A key is names joined by `/` (`libraries/news/drafts.json`). A key with nothing there reads as `undefined`, never an
error. A key that's empty, or has `.` or `..` anywhere, is a mistake in the code, and throws. Storage that many processes
share may also have `lock(key)`. It takes a lease on one key and answers what lets it go, so a change in one Worker
waits for another's.

There are three:

- `fileStorage(folder)` (`./node`) keeps it as files in a folder.
- `r2Storage(bucket)` (`./cloudflare`) keeps it in an R2 bucket bound to a Worker, and locks (below).
- `s3Storage({ endpoint, bucket, accessKeyId, secretAccessKey, region })` keeps it in a bucket of anything that speaks
  S3 (AWS, R2 from anywhere, MinIO), on any host. Each request is signed with its keys.

Each lists through every page of its bucket's answers. One contract test (`test/storage.spec.ts`) runs against them all.

`within(storage, folder)` is storage seen from inside a folder of another, and its keys can't climb out of it.
`inFolder(storage, name)` is a studio's own folder of shared storage, `studios/<name>/`, or the storage as it is with no
name. That's how a preview of the studio keeps to its own folder of the previews' bucket.

## The store

`createStore(storage)` keeps the libraries over any Storage, as JSON files laid out in one place, a folder per library.
It keeps what each library holds while it's edited: drafts, layouts, look, the template's look it last took, icons,
samples and preview files. A missing or broken file reads as where it starts.

- **One change at a time.** The store's changes run one after another, so two at once can't read a file and write over
  each other.
- **Across Workers.** R2's storage locks, as every Worker shares it, and each request may be in an isolate of its own.
  Over storage that locks, a change takes `.change-lock` first and lets go after, even when it throws. The lease is
  taken only by a write on the very version of it that was read (R2's `etagMatches`), so of two at once, one gets it.
  A lease older than a minute is taken over, as its Worker is gone.
- **Revisions.** Drafts, look and layouts each have a revision. A save made from an older copy than the server's is
  refused with a 409 in a sentence, so it never writes over someone's work.
- **History.** Every save snapshots all three into the library's history, and the newest 50 are kept. Restoring one
  saves it as a snapshot of its own.
- **Images and fonts** are uploaded as base64, and checked by their ending, their size and how their bytes start.
  They're published as they're saved, under a name with their fingerprint, so an app caches them for good. A library's
  fonts get a stylesheet made from their faces.
- **The trash.** A deleted library goes to the trash with what it published, kept for 30 days and brought back as it
  was. Nothing runs on a timer: what's older goes whenever the trash is read or added to.

## Locks

The handler is given an **auth**: whether a request may come in. It's asked of every request but those for
`/published/`, which any app reads with no login. Each auth is a function of the request and its host's `env`, so every
lock is the same shape:

- `oidc({ issuer, audience, allow })` lets in a bearer token from any standard OIDC provider (below). That's a person's
  from the studio's sign-in, or a script's by client credentials. The deployed studio uses it.
- `localOnly` lets in a request addressed to this machine. The dev server and `wrangler dev` use it.
- `anyOf(...auths)` lets a request in when any of them does. The deployed studio's is `anyOf(localOnly, oidcFromEnv())`.
  Cloudflare never hands a deployed Worker a request addressed to `localhost`, so only `wrangler dev` comes in that way.

An auth that knows who's asking answers `{ person }` rather than `true`, with who it is (as the roles know them, below)
and their role. The handler hands it to every route as `context.person`, and what they may do as `context.access`, a
module's routes too. So whatever records someone (an extension's `addedBy`) records them the same way:

- `oidc()` records a person by the claim it names, `person` (`email` unless told otherwise). It never uses the
  provider's own id (`sub`), so what's recorded reads the same after the provider is swapped.
- `localOnly` records `this machine`.
- A token with no such claim, a script's by client credentials, is nobody, and what it does is recorded with no one.

A setting is given as itself, or as a function reading it from `env`
(`oidc({ issuer: (env) => env.OIDC_ISSUER, … })`), as a Worker gets its settings with each request. Left unset, it lets
nobody in.

A refused request is answered 401, asking for what the lock wants (`WWW-Authenticate`). A lock with nothing to send
(`localOnly`) answers 403 instead. A `POST` must say it's JSON, or it's answered 415. A browser sends another site's form
or text `POST` without asking first, and this way such a request can't change anything.

On the other side, `serverHeaders()` (`@curlytail/sdk/login`) reads what a script sends from its environment: a token
from the same provider, by client credentials. So people and scripts come in the same way.

### Signing in with any OIDC provider

`oidc({ issuer, audience })` lets in a request carrying `Authorization: Bearer <token>` from any provider that speaks
OIDC (Logto, WorkOS, Auth0, Keycloak and the like). `@munsonlabs/tokengate` checks it here with the standards alone:

- the issuer's keys, found through its `/.well-known/openid-configuration` and kept;
- the signature, the issuer and the expiry;
- the `audience`, the API the token was asked for.

A provider whose access tokens carry no audience is given `clientId` instead: the client the token must have been given
to (`client_id` or `azp`). Nothing in it names a provider, so swapping one for another is a change of settings. Its
options:

- `allow: { emails, domains, groups, clients }` keeps out a good token from anyone else. It lists emails (verified,
  unless the token says otherwise), email domains, groups, and clients that came in by client credentials (scripts).
  With none, every token the issuer signs for the audience is let in.
- `claims: { email, groups }` names the claims those are read from (`email` and `groups` unless told otherwise), as
  each provider puts them where it likes.
- `person` is the claim a person is known by (above).
- `roles: { claim, admins }` says what each person may do (below).

Each is a setting, the value itself or read from `env`. `oidcFromEnv()` reads them all from a host's settings:

| Setting                                                        | What it sets                                  |
| -------------------------------------------------------------- | --------------------------------------------- |
| `OIDC_ISSUER`                                                  | The issuer                                    |
| `OIDC_AUDIENCE` or `OIDC_CLIENT_ID`                            | The audience, or the client                   |
| `OIDC_ALLOW_EMAILS`, `OIDC_ALLOW_DOMAINS`, `OIDC_ALLOW_GROUPS` | Who's let in, each a list separated by commas |
| `OIDC_ALLOW_CLIENTS`                                           | Which scripts are let in, separated by commas |
| `OIDC_EMAIL_CLAIM`, `OIDC_GROUPS_CLAIM`, `OIDC_PERSON_CLAIM`   | The claims read                               |
| `OIDC_ROLE_CLAIM`, `OIDC_ADMINS`                               | The roles' claim and the admins' list         |

Unset, it lets nobody in. A refused request is answered 401, asking for a bearer token.

### Roles

Whoever the sign-in lets in can do what their role lets them:

- a **viewer** looks;
- an **editor** also changes drafts, and makes a library;
- a **publisher** also publishes, makes live, deletes and changes the studio's settings;
- an **admin** can do everything.

The OIDC provider gives each person their role, through `oidc({ roles })`:

- `claim` is a claim of the token holding one role or several (`viewer`, `editor`, `publisher` or `admin`).
- `admins` lists who's an admin whatever their token says, so the studio is never left without one. Each is an email
  (`sam@example.com`), `@` and a domain (`@example.com`), a group the groups claim names, or a script's client id
  (`pipeline`).

With neither set, everyone let in is a publisher and an admin, as before there were roles. With either set:

- whoever the admins' list names is an admin;
- anyone else has the role their token's claim gives, the highest where it gives several (an `admin` there is an admin
  too);
- someone whose claim gives none is a viewer, as the allow list let them in.

A script by client credentials gets its role the same way: the claim in its own token, or its client id in the admins'
list. `localOnly`'s machine can do everything.

Each route says the least role it needs: a viewer for a `GET`, and an editor for anything else unless it says more. The
sdk's `SERVER_ROUTES` lists each, and a test holds the routes to it. A module's route says it the same way,
`router.post(path, answer, 'publisher')`. A request with less is refused 403, with a sentence saying who can and what
they are (`Only a publisher can do this: you’re an editor.`).

`GET /api/me` answers who's signed in, their role, whether they're an admin, and whether roles are on. The studio hides
or turns off what they can't do by it.

### Sharing a library

With roles on, a library is seen only by the people it's shared with, each at a role in it. Its access is kept with it,
in `libraries/<id>/access.json`, so it goes to the trash and comes back with it. It's `{ everyone, shares }`:

- `everyone` shares it with everyone signed in, at their role across the studio;
- each share is a who (an email, `@` and a domain, a group, or a script's client id) and a role.

A person's role in a library is the highest of `everyone`'s and of each share naming them, their group's or their own.
An admin is a publisher of every library, so none is left with nobody. Whoever makes a library is its first publisher.

- `/api/libraries` and its summary list only the libraries shared with whoever asks, each with their `role` in it. So
  does a module's route answering across libraries, by the server's `sharing` service (below).
- A route about a library (`:library` in its path, a module's too) is held to the person's role there. For a library
  not shared with them, it answers 404, as if it weren't there.
- The trash lists only the libraries they could bring back, those they're a publisher of.
- `GET /api/libraries/<id>/access` answers who it's shared with. `PUT`, a publisher's, shares it, and is refused in a
  sentence when it would leave nobody to publish it.

With roles off, every library is everyone's and nothing is kept.

A library made before roles were set has no access kept, and is read as shared with nobody (`{ shares: [] }`). Only the
admins see it, and anyone else is answered 404, until an admin shares it. Nothing is written for it until its access is
saved.

A script by client credentials (the deploy's check, or an agent) has no email. It's named by its client's id, in the
admins' list as in a library's shares (`pipeline`), and a library it makes is shared with it. The AI's builds save as
whoever asked for them, by the login the studio hands on with the build, so each is refused as that person would be.

## The handler

`createHandler({ auth, origins, bodyLimit })` builds the routes once, and answers with a handler: its `fetch` and
`routes`.

- **`fetch(request, { storage, env })`** answers a request with that request's Storage (a Worker makes one per
  request). It answers `undefined` when the path isn't the server's (`/api/` and `/published/`), and each host answers
  that with a 404.
- **CORS.** `/published/` is open, and any site may read it (CORS `*`). `/api/` needs `auth`, and answers CORS only to a
  request from one of the studio's own `origins`. A preflight from anywhere else gets nothing it may do. `origins` is a
  list, or read from a host's `env` (`(env) => env.STUDIO_ORIGINS`, separated by commas), as a Worker's settings come
  with each request. It's what lets a studio whose page is served from another address than its server's ask it.
- **The body's size.** A request's body is read only up to `bodyLimit` bytes (10 MB without it), with
  `@munsonlabs/thinwire`'s `bodyWithin`. A body over it, by its `Content-Length` or counted as it arrives, is answered
  413 with a sentence saying the limit, before any route reads it, `/published/` included. `serveApi`,
  `curlytailServer` and `cloudflareWorker` each take `bodyLimit` and hand it on. In Node a body is read only as the
  handler reads it, so one over the limit is never held whole, and its connection closes once the 413 is sent.
- **Caching.** In Node (`toNodeMiddleware`, `curlytailServer`, `serveApi`), what's published is tagged with a weak
  `ETag` of its bytes. A request naming it is answered 304 with nothing, and a reader that takes gzip gets it gzipped,
  both by `@munsonlabs/thinwire`. As a Worker, the edge compresses, and its cache (`lastgood`) keeps what never changes.
- **Errors.** A route that throws a `ServerError(message, status)` answers that status with `{ error: message }`. Any
  other error is logged, and answers 500 with a sentence, never its stack.
- **Its routes** are every path in the sdk's `PATHS`. Each is given the store kept for its request's Storage. They cover:
  - the libraries: list, `summary`, create, delete to the trash, the trash and restore;
  - what each keeps while it's edited: drafts, layouts and look with their revisions (a save from an older one is
    answered 409 in a sentence), the template's look it last took, icons, samples, history and preview files;
  - a library's images and fonts;
  - the studio's settings and branding, checked, with a problem answered 400 in a sentence;
  - what's published: the studio's files, and a library's images, fonts and preview files.
- **`routes()`** lists each `{ method, path }` as registered, and a path ending in `*` takes anything under it. Each
  path is written once, in the sdk's `PATHS` (`@curlytail/sdk/api`), which the client shares. The sdk's `SERVER_ROUTES`
  lists every route as data, and a test fails when it and `routes()` differ. `ServerError` is the sdk's too
  (`@curlytail/sdk/server`), so a module's server part throws the one the handler answers.

## Modules

`createHandler({ modules })` mounts each module's server part, once:
`{ name, routes(router, { service }), published(router, { service }), provides, settingsProblem(part), summary(store, library) }`.

- **Where it answers.** Its `routes` answer under `/api/<name>/`, behind the studio's lock as the server's own are.
  What it `published` answers under `/published/`, open. A path under `/api/` that no module or route answers is a 404
  from the server, never the studio's page.
- **Its name** must be lowercase letters, digits and dashes. A name that isn't, one the server answers itself
  (`libraries`, `settings`, …), or two the same, throws a `[curlytail]` sentence.
- **Its store.** Each route is answered with the store kept to the module (`moduleStore`). It can't name another
  module's. It has:
  - whether a library's there, and what each keeps, to read;
  - a library's drafts, look, layouts and icons, to save as the server's own routes do, with a revision each;
  - its own part of the studio's settings;
  - JSON in its own folders: `libraries/<id>/modules/<name>/`, which goes to the trash and back with the library, and
    `modules/<name>/`;
  - JSON in a library's published folder (`published(id)`);
  - `oneAtATime`, the store's queue, so a change of its own takes its turn with every other, across Workers too.
- **Services.** A module reaches another only through `service(name)`, what that one `provides`. It's resolved once, as
  the handler is made, and is nothing when no module provides it, as any module may be left out. A service that reads
  what its module keeps is `provides(own)`. Its functions are given the caller's route context, and `own(context)` is
  the providing module's own store for that request, so it reads its own folders and never the caller's.
  `provides(own, { service })` reaches other services, for its functions to call as they're asked.
- **`sharing`** is the one service the server offers itself. `libraries(context)` is the libraries the person a route
  answers may see, each with their `role` in it where there are roles, as `/api/libraries` lists them. That's every one
  for an admin, or where roles are off. A module's store lists no library, so a route answering across libraries lists
  them by `sharing`, and answers only about those. A module that provides `sharing` throws a `[curlytail]` sentence.
- **Settings and summary.** Its part of the studio's settings, under its name, is checked by its `settingsProblem`, and
  a sentence is answered 400. A part no module has is refused. Its `summary` of a library is in the libraries' summary,
  under its name.

## In Node

`toNodeMiddleware(handler, storage)` is the handler as `(req, res, next)`, for Vite's dev server or Connect. A request's
body is carried in and an answer's bytes carried out as they are, and a path that isn't the server's is passed to
`next()`. In Node the process lasts, so one Storage serves every request.

`curlytailServer({ folder })` is a Vite plugin that runs it in the dev server, over `fileStorage(folder)`, the files in a
folder on disk. Its settings are the process's environment (`env`). Its auth is `localOnly` unless it's given another
(`npm run dev:oidc` gives `apps/api`'s `oidcFromEnv()`). A request addressed to `localhost` or `127.0.0.1` needs no
login, as the dev server is yours, and a request to any other host is refused.

### The API at an address of its own

The studio's page is plain static files (`apps/studio`'s build, given its API's address), so any static host serves it.
The server answers only its API and what's published:

- **A Worker**: `export default cloudflareWorker({ modules })` (`./cloudflare`), over the R2 bucket bound as
  `LIBRARIES`, with a studio's folder of it in `STUDIO_FOLDER`.
- **Node or a container**: `serveApi({ storage, auth, origins, modules })` (`./node`, below).

Each answers `/api/` and `/published/`, and anything else with a 404 in a sentence. Each answers the studio's page with
CORS only from the addresses it's told: `origins`, or as a Worker its `STUDIO_ORIGINS` setting, separated by commas.
`/published/` answers any app.

### The API on Node

`serveApi({ storage, auth, origins, modules })` answers the API and what's published from one Node process, on `port`
(8787). It's the same handler a Worker runs. Its storage can be any: `fileStorage(folder)` on a disk that lasts, or
`s3Storage(…)`, a bucket that speaks S3, for a container that keeps nothing.

```ts
// server.ts, at the repo's root once it's built
import { oidcFromEnv, s3Storage } from '@curlytail/server'
import { serveApi } from '@curlytail/server/node'
import releases from '@curlytail/releases/server'

const { env } = process
const storage = s3Storage({
  endpoint: env.S3_ENDPOINT!,
  bucket: env.S3_BUCKET!,
  accessKeyId: env.S3_KEY_ID!,
  secretAccessKey: env.S3_SECRET!,
  region: 'auto',
})
const api = await serveApi({
  storage,
  auth: oidcFromEnv(),
  origins: (settings) => settings.STUDIO_ORIGINS,
  modules: [releases],
})
console.log(`The API is at ${api.url}`)
```

Everything but `/published/` is behind its lock, `auth` (`oidcFromEnv()`, its provider read from the `OIDC_*`
settings). It won't start without one. Node can't tell a request from this machine from one a proxy in front of it
forwarded, so `localOnly` is no lock here. Its `env`, where a setting is read, is the process's, like `STUDIO_ORIGINS`
above, the studio's page's addresses. In a container:

```dockerfile
FROM node:24-slim
WORKDIR /curlytail
COPY . .
RUN npm ci && npm run build
EXPOSE 8787
CMD ["node", "server.ts"]
```

Run it with `docker run -p 8787:8787 --env-file api.env curlytail-api`. `api.env`, kept out of git and out of the image,
sets the `OIDC_*` settings, `STUDIO_ORIGINS` and the bucket's keys. Serve it over HTTPS (a platform's, or a proxy in
front), as a token is sent with every request.

As a Worker, what's published goes through the edge's cache (`caches.default`, `@munsonlabs/lastgood`'s
`throughCache`), so readers keep their widgets when the studio can't answer:

- A file that never changes (a release's, or one named by its hash, sent `immutable`) is served from the edge once it's
  there, never reading the bucket.
- Any other, a channel's index first, is read fresh every time while the bucket answers. Its last good answer is kept a
  week, and served only when reading fails (an error, or a 5xx). It's sent `no-cache`, saying it's a kept copy
  (`X-Served-From`).
- A 404 is never kept, nor anything under `/api/`.

`apps/api` runs it in `npm run dev` (its `vite.config.ts`), and deploys it as a Worker of its own: its `src/worker.ts` is
`export default cloudflareWorker({ modules })`. The studio's page, `apps/studio`, is static files elsewhere calling it.
