# server/src

`index.ts` is the main entry, which knows no host: `handler.ts` builds the routes once (`router.ts`, each registered by
method and path, `:name` a part filled in, `routes/` saying what each answers, over the store kept for the request's
Storage) and answers a request on one of its paths (`paths.ts`, from the sdk's `PATHS`):
`/published/` open, `/api/` only once its auth lets the request in, `cors.ts` saying who may read the answer, and
nothing for any other path. A thrown `ServerError` (the sdk's, `@curlytail/sdk/server`) answers its status, anything else a logged 500
(`answers.ts`, with the answers every route shares). `types/` names what a host gives it: a **Storage** (`storage/`) and an **auth**.

| Folder        | What it holds                                                                                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storage/`    | `s3Storage` (`s3.ts`), a Storage on any host; what keeps a Storage to a folder of another (`folder.ts`), and the keys every Storage takes (`keys.ts`)                                        |
| `store/`      | `createStore(storage)`: the libraries and what each keeps, as JSON files laid out in one place, changed one at a time                                                                        |
| `modules/`    | Each module's server part mounted: its name checked, its services resolved once, its routes under `/api/<name>/` and what it publishes, each answered with its store kept to its own folders |
| `routes/`     | What each route answers, each file a part of the API: what's published, health, a library's images and fonts                                                                                 |
| `auth/`       | The locks that work on any host, `oidc`, `localOnly` and `anyOf`, and what every auth shares; the roles a token is given                                                                     |
| `access/`     | What a request let in may do, and each route's least role checked before it answers, refused 403 in a sentence                                                                               |
| `problems/`   | What's wrong with what a request sends, as a sentence a route answers 400 with                                                                                                               |
| `types/`      | `Storage`, `Auth`, `Settings` and `Host`, what a host gives the handler; `Handler` and `Route`, what it answers with                                                                         |
| `node/`       | The `./node` entry, everything Node: `toNodeMiddleware`, `curlytailServer`, `fileStorage` and `localOnly`                                                                                    |
| `cloudflare/` | The `./cloudflare` entry, everything Cloudflare: `cloudflarePages`, `cloudflareWorker` and `r2Storage` (`r2.ts`)                                                                             |

Another host is a folder beside `node/` and `cloudflare/`, its own entry, giving the handler its Storage and auth, and serving the
page where the handler answers nothing; a Storage that works on any host goes in `storage/`.
