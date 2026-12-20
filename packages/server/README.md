<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/server.svg" width="176" height="176" alt="Curlytail Server">

# @curlytail/server

</div>

The studio's server: its API and what's published, behind its auth, on any host.

It knows no host. Where it runs gives it, for each request, a **Storage** (where what's published is kept) and the
studio's page, and it's given an **auth** (whether a request may in). `./cloudflare` runs it on Cloudflare Pages over
R2, letting in its OIDC provider's tokens; `./node` in Vite's dev server, or on any Node host or container.

## Entries

| Entry          | What it is                                                                                                                                                                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.`            | `createHandler({ auth, origins, modules, bodyLimit })`, the server's routes and each module's as a `fetch` handler; `oidc`, `oidcFromEnv`, `localOnly`, `anyOf`; `ServerError`; `inFolder`; `s3Storage`; the types of a server module; knows no host                                                                     |
| `./node`       | `curlytailServer({ folder, modules })`, the server in Vite's dev server over files; `serveStudio({ storage, pages, auth })`, the built studio and its server, or the server alone, on any Node host or container; `toNodeMiddleware`; `fileStorage`; `localOnly`                                                         |
| `./cloudflare` | `cloudflarePages({ modules, folder, origins, edgeCache })`, the server as a Pages Function over R2, signed in by OIDC; `cloudflareWorker(…)`, the same as a Worker of its own, the studio's page elsewhere; its modules mounted once an isolate, what's published through the edge's cache; `studioStorage`; `r2Storage` |

## Storage

Everything the server keeps goes through a **Storage** of six functions: `read(key)` and `write(key, text)` for text,
`readBytes(key)` and `writeBytes(key, bytes, type)` for a file that isn't (a font, a picture), `list(folder)`, every key
under a folder however deep, in order, and `remove(key)`, a key or a folder with everything under it. A key is names
joined by `/` (`libraries/news/drafts.json`); one with nothing there reads as `undefined`, never an error. A key that's
empty, `.` or `..` anywhere is a mistake in the code, and throws. Storage many processes share may also `lock(key)`: a lease
on one key, answering what lets it go, so a change in one Worker waits for another's.

`fileStorage(folder)` (`./node`) keeps it as files in a folder; `r2Storage(bucket)` (`./cloudflare`) in an R2 bucket
bound to a Worker or a Pages Function, which locks (below); `s3Storage({ endpoint, bucket, accessKeyId, secretAccessKey, region })` in a
bucket of anything that speaks S3 (AWS, R2 from anywhere, MinIO), each request signed with its keys, on any host. Each
lists through every page of its bucket's answers. One contract test (`test/storage.spec.ts`) runs against them all.
`within(storage, folder)` is storage seen from inside a folder of another, whose keys can't climb out of it, and
`inFolder(storage, name)` a studio's own folder of shared storage, `studios/<name>/`, or the storage as it is with no
name: a preview of the studio keeps to its own folder of the previews' bucket that way.

## The store

`createStore(storage)` keeps the libraries and what each keeps while it's edited (drafts, layouts, look, icons,
samples, preview files) as JSON files laid out in one place, a library one folder, over any Storage. Its changes run
one at a time, so two at once can't read a file and write over each other; a missing or broken file reads as where it
starts. Over storage that locks (R2's, which every Worker shares, each request perhaps in an isolate of its own), a
change takes `.change-lock` first and lets go after, even when it throws, so two Workers never write over each other
either: the lease is taken only by a write on the very version of it read (R2's `etagMatches`), so of two at once one
gets it, and one older than a minute is taken over, as its Worker is gone. Each of drafts, look and layouts has a revision: a save made from an older copy than the server's is refused
with a 409 in a sentence, never written over someone's work, and every save snapshots all three into the library's
history, its newest 50 kept, any of them restored as a snapshot of its own. A library's images and fonts are uploaded as base64, checked by
their ending, their size and how their bytes start, and published as they're saved under a name with their fingerprint,
so an app caches them for good; its fonts get a stylesheet made from their faces. A deleted library goes to the trash, what it published with it, kept for
30 days and brought back as it was; nothing runs on a timer, as what's older goes whenever the trash is read or added to.

## Locks

The handler is given an **auth**: whether a request may in, asked of every request but those for `/published/`, which
any app reads with no login. Each is a function of the request and its host's `env`, so every lock is the same shape:

- `oidc({ issuer, audience, allow })`: a bearer token from any standard OIDC provider (below), a person's from the
  studio's sign-in or a script's by client credentials. The deployed studio's.
- `localOnly`: a request addressed to this machine. The dev server's, and `wrangler dev`'s.
- `anyOf(...auths)`: in when any of them lets it in. The deployed studio's is `anyOf(localOnly, oidcFromEnv())`:
  Cloudflare never hands a deployed Worker or Function a request addressed to `localhost`, so only `wrangler dev` is let in that way.

An auth that knows who's asking answers `{ person }` rather than `true` (with who it is to the roles, below, and its
role), and the handler hands it to every route as `context.person`, and what it may do as `context.access`, a module's too, so whatever records someone (an extension's `addedBy`) records them one way:
`oidc()`'s by the claim it names, `person` (`email` unless told otherwise), never the provider's own id (`sub`), so
what's recorded reads the same after the provider is swapped; `localOnly`'s as `this machine`. A token with no such
claim, a script's by client credentials, is nobody, and what it does is recorded with no one.

A setting is given as itself or as a function reading it from `env` (`oidc({ issuer: (env) => env.OIDC_ISSUER, … })`),
as a Worker gets its settings with each request; unset, it lets nobody in. A refused request is answered 401 asking for
what the lock wants (`WWW-Authenticate`), or 403 by a lock there's nothing to send to (`localOnly`). A `POST` must say it's JSON (415 if not): a browser sends another
site's form or text `POST` without asking first, and this way it can't change anything. On the other side,
`serverHeaders()` (`@curlytail/sdk/login`) reads what a script sends from its environment: a token from the same
provider by client credentials, so people and scripts come in one way.

### Signing in with any OIDC provider

`oidc({ issuer, audience })` lets in a request carrying `Authorization: Bearer <token>` from any provider that speaks
OIDC (Logto, WorkOS, Auth0, Keycloak and the like), checked here by `@munsonlabs/tokengate` with the standards alone:
the issuer's keys found through its `/.well-known/openid-configuration` and kept, the signature, the issuer, the expiry
and the `audience`, the API the token was asked for. A provider whose access tokens carry no audience is given
`clientId` instead, the client the token must have been given to (`client_id` or `azp`). Nothing in it names a
provider, so swapping one for another is a change of settings:

- `allow: { emails, domains, groups, clients }` keeps out a good token from anyone else: an email (verified, unless
  the token says it isn't), an email's domain, a group, or a client that came in by client credentials (a script). With
  none, every token the issuer signs for the audience is let in.
- `claims: { email, groups }` names the claims they're read from (`email` and `groups` unless told otherwise), as each
  provider puts them where it likes; `person`, the claim a person is known by (above).

- `roles: { claim, admins }` says what each is let do (below).

Each is a setting, the value or read from `env`; `oidcFromEnv()` reads them all from a host's settings: `OIDC_ISSUER`,
`OIDC_AUDIENCE` or `OIDC_CLIENT_ID`, `OIDC_ALLOW_EMAILS`, `OIDC_ALLOW_DOMAINS`, `OIDC_ALLOW_GROUPS` and
`OIDC_ALLOW_CLIENTS` (each a list separated by commas), `OIDC_EMAIL_CLAIM`, `OIDC_GROUPS_CLAIM` and `OIDC_PERSON_CLAIM`,
and the roles' `OIDC_ROLE_CLAIM` and `OIDC_ADMINS`. Unset, it lets nobody in. A refused request is answered 401 asking
for a bearer token.

### Roles

Who the sign-in lets in can do what their role lets them: a **viewer** looks, an **editor** also changes drafts (and
makes a library), a **publisher** also publishes, makes live, deletes and changes the studio's settings. An **admin**
can do everything. The OIDC provider gives each their role, `oidc({ roles })`:

- `claim`, a claim of the token holding a role, or several (`viewer`, `editor`, `publisher` or `admin`);
- `admins`, a list of who's an admin whatever their token says, so the studio is never left without one: an email
  (`sam@example.com`), `@` and a domain (`@example.com`), else a group the groups claim names or a script's client id
  (`pipeline`).

With neither set, everyone let in is a publisher and an admin, as before there were roles. With either set, whoever the
admins' list names is an admin; anyone else has the role their token's claim gives, the highest where it gives several
(an `admin` there is an admin too), and a viewer where it gives none, as the allow list let them in. A script by client
credentials gets its role the same way: the claim in its own token, or its client id in the admins' list. `localOnly`'s
machine can do everything. Each route says the least it needs, a viewer for a `GET` and an editor for anything else unless it
says more (the sdk's `SERVER_ROUTES` lists each, and a test holds the routes to it); a module's route says it the same
way, `router.post(path, answer, 'publisher')`. A request with less is refused 403 with a sentence saying who can and
what they are (`Only a publisher can do this: you’re an editor.`). `GET /api/me` answers who's signed in, their role,
whether they're an admin, and whether roles are on, which the studio hides or disables what they can't do by.

### Sharing a library

With roles on, a library is seen only by the people it's shared with, each at a role in it. Its access is kept with it
(`libraries/<id>/access.json`, so it goes to the trash and comes back with it): `{ everyone, shares }`, `everyone`
sharing it with everyone signed in at their role across the studio, and each share a who (an email, `@` and a domain,
a group, a script's client id) and a role. A person's role in a library is the highest of everyone's and each share
naming them, a group's or their own; an admin is a publisher of every library, so none is left with nobody. Whoever
makes a library is its first publisher. `/api/libraries` and its summary list only those shared with whoever asks,
each with their `role` in it; a route about a library (`:library` in its path, a module's too) is held to the person's
role there, and answered 404, as if it weren't there, for one not shared with them; the trash lists only those they
could bring back, a publisher's of each. `GET /api/libraries/<id>/access` answers who it's shared with, and
`PUT`, a publisher's, shares it, refused in a sentence when it leaves nobody to publish it. With roles off, every
library is everyone's and nothing is kept.

A library made before roles were set has no access kept, and is read as shared with nobody (`{ shares: [] }`): only the
admins see it, anyone else is answered 404, till an admin shares it. Nothing is written for it till its access is
saved.

A script by client credentials, the deploy's check or an agent, has no email: it's named by its client's id, in the
admins' list as in a library's shares (`pipeline`), and a library it makes is shared with it. The AI's builds save as
whoever asked for them, the login the studio hands on with the build, so each is refused as that person would be.

## The handler

`createHandler({ auth, origins, bodyLimit })` builds the routes once and answers with a handler, its `fetch` and `routes`:

- `fetch(request, { storage, env })` answers a request with that request's Storage (a Worker makes one per request), or
  `undefined` when the path isn't the server's (`/api/` and `/published/`), for whatever serves the rest: the page.
- `/published/` is open: any site may read it (CORS `*`). `/api/` needs `auth`, and answers CORS only to a request from
  one of the studio's own `origins`; a preflight from another gets nothing it may do. `origins` is a list, or read from
  a host's `env` (`(env) => env.STUDIO_ORIGINS`, a list separated by commas), as a Worker's settings come with each
  request; it's what lets a studio whose page is served from another address than its server's (below) ask it.
- A request's body is read only up to `bodyLimit` bytes (10 MB without it), with `@munsonlabs/thinwire`'s `bodyWithin`:
  one over it, by its `Content-Length` or counted as it arrives, is answered 413 with a sentence saying the limit,
  before any route reads it, `/published/` included. `serveStudio`, `curlytailServer` and `cloudflarePages` each take
  `bodyLimit` and hand it on. In Node a body is read only as the handler reads it, so one over the limit is never held
  whole, and its connection closes once the 413 is sent.
- In Node (`toNodeMiddleware`, `curlytailServer`, `serveStudio`) what's published is tagged with a weak `ETag` of its
  bytes, a request naming it answered 304 with nothing, and gzipped for a reader that takes gzip, both by
  `@munsonlabs/thinwire`. On Cloudflare the edge compresses, and its cache (`lastgood`) keeps what never changes.
- A route that throws a `ServerError(message, status)` answers that status with `{ error: message }`; any other error
  is logged and answers 500 with a sentence, never its stack.
- Its routes, every path the sdk's `PATHS`: the libraries (list, `summary`, create, delete to the trash, the trash,
  restore), what each keeps while it's edited (drafts, layouts and look with their revisions, a save from an older one
  answered 409 in a sentence; icons, samples, history, preview files), its images and fonts, the studio's settings and
  branding (checked, a problem answered 400 in a sentence), and what's published: the studio's files, a library's
  images, fonts and preview files. Each is given the store kept for its request's Storage.
- `routes()` lists each `{ method, path }` as registered, a path ending in `*` taking anything under it. Each path is
  written once, in the sdk's `PATHS` (`@curlytail/sdk/api`), which the client shares, and the sdk's `SERVER_ROUTES`
  lists every route as data; a test fails when it and `routes()` differ. `ServerError` is the sdk's too
  (`@curlytail/sdk/server`), so a module's server part throws the one the handler answers.
- Called itself, `handler(request, { storage, env, page })` answers every request: the server's paths as `fetch` does,
  anything else with the host's `page`, behind the same lock as `/api/`, as `cloudflarePages` does.

## Modules

`createHandler({ modules })` mounts each module's server part, once:
`{ name, routes(router, { service }), published(router, { service }), provides, settingsProblem(part), summary(store, library) }`.

- Its `routes` answer under `/api/<name>/`, behind the studio's lock as the server's own are; what it `published`
  answers under `/published/`, open. A path under `/api/` no module or route answers is a 404 from the server, never
  the studio's page. A name that isn't lowercase letters, digits and dashes, one the server answers itself
  (`libraries`, `settings`, …), or two the same, throws a `[curlytail]` sentence.
- Each route is answered with the store kept to the module (`moduleStore`): every library and what it keeps, to read,
  and its drafts, look, layouts and icons to save as the server's own routes do, a revision each;
  its own part of the studio's settings; JSON in its own folders, `libraries/<id>/modules/<name>/` (which go to
  the trash and back with the library) and `modules/<name>/`, and in a library's published folder (`published(id)`); and
  `oneAtATime`, the store's queue, so a change of its own takes its turn with every other, across Workers too. Another
  module's it can't name.
- It reaches another module only through `service(name)`, what that one `provides`, resolved once as the handler's
  made: nothing when no module provides it, as any module may be left out. A service that reads what its module keeps
  is `provides(own)`: its functions are given the caller's route context, and `own(context)` is the providing module's
  own store for that request, so it reads its own folders and never the caller's.
- Its part of the studio's settings, under its name, is checked by its `settingsProblem` (a sentence answered 400); a
  part no module has is refused. Its `summary` of a library is in the libraries' summary under its name.

## In Node

`toNodeMiddleware(handler, storage)` is the handler as `(req, res, next)`, for Vite's dev server or Connect: a request's
body carried in and an answer's bytes carried out as they are, and a path that isn't the server's passed to `next()`.
In Node the process lasts, so one Storage serves every request. `curlytailServer({ folder })` is a Vite plugin that
runs it in the dev server, over `fileStorage(folder)`, the files in a folder on disk, its settings the process's
environment (`env`). Its auth is `localOnly` unless it's given another (`npm run dev:oidc` gives `apps/api`'s
`oidcFromEnv()`): a request addressed to `localhost` or `127.0.0.1` needs no login, as the dev server is yours, and one
to any other host is refused.

### The server at an address of its own

The studio's page is plain static files (`apps/studio`'s build, given its server's address), so any static host
serves it (`apps/api` is the server so), and the server answers only its API and what's published, from any host:

- **A Worker**: `export default cloudflareWorker({ modules })` (`./cloudflare`), over the R2 bucket bound as
  `LIBRARIES`, answering `/api/` and `/published/`, and a 404 in a sentence for anything else.
- **Node or a container**: `serveStudio({ storage, auth, origins })` with no `pages` (below), the same.

Each answers the studio's page with CORS only from the addresses it's told (`origins`; on Cloudflare its
`STUDIO_ORIGINS` setting, a list separated by commas), and `/published/` to any app.

### The studio on any Node host or container

`serveStudio({ storage, pages, auth, modules })` serves the built studio's pages (`pages`, its `dist/`) and its
server from one Node process, on `port` (8787): the same handler a Worker runs, called itself, its page the folder's
files (`@munsonlabs/sitefolder`), a hashed `assets/` file cached for good and any page address it hasn't its
`index.html`, for the studio's router, while a missing file is a 404. Its storage is any: `fileStorage(folder)` on a
disk that lasts, or `s3Storage(…)`, a bucket that speaks S3, for a container that keeps nothing.

```ts
// server.ts, beside the studio's build
import { oidcFromEnv, s3Storage } from '@curlytail/server'
import { serveStudio } from '@curlytail/server/node'
import releases from '@curlytail/releases/server'

const { env } = process
const storage = s3Storage({
  endpoint: env.S3_ENDPOINT!,
  bucket: env.S3_BUCKET!,
  accessKeyId: env.S3_KEY_ID!,
  secretAccessKey: env.S3_SECRET!,
  region: 'auto',
})
const studio = await serveStudio({ storage, pages: 'dist', auth: oidcFromEnv(), modules: [releases] })
console.log(`The studio is at ${studio.url}`)
```

Everything but `/published/` is behind its lock, `auth` (`oidcFromEnv()`, its provider read from `OIDC_*` settings).
It won't start with none: Node can't tell a request
from this machine from one a proxy in front of it forwarded, so `localOnly` is no lock here. It won't start without
the build it's named either; with no `pages`, it's the server alone (above). Its `env`, where a setting is read, is the process's. In a container:

```dockerfile
FROM node:24-slim
WORKDIR /studio
COPY . .
RUN npm ci && npm run build
EXPOSE 8787
CMD ["node", "server.ts"]
```

`docker run -p 8787:8787 --env-file studio.env studio`, where `studio.env` (kept out of git and out of the image) sets
the `OIDC_*` settings and the bucket's keys. Serve it over HTTPS (a platform's, or a proxy in front): a token is sent
with every request.

On Cloudflare, what's published goes through the edge's cache (`caches.default`, `@munsonlabs/lastgood`'s
`throughCache`), so readers keep their widgets when the studio can't answer: a file that never changes (a release's,
one named by its hash: sent `immutable`) is served from the edge once it's there, never reading the bucket; any other,
a channel's index first, is read fresh every time while the bucket answers, its last good answer kept a week and served
only when reading fails (an error, or a 5xx), `no-cache` and saying it's a kept copy (`X-Served-From`). A 404 is never
kept, nor anything under `/api/`.

`apps/api` runs it in `npm run dev` (its `vite.config.ts`) and deployed as a Worker of its own: its `src/worker.ts` is
`export default cloudflareWorker({ modules })`, and the studio's page, `apps/studio`, is static files elsewhere calling
it. `cloudflarePages` is the same server as a Pages Function, the page and the API on one address.
