# server/src

`index.ts` is the main entry, which knows no host: `handler.ts` answers every request (`/published/` open, everything
else only once its auth lets the request in, then the API, `/api/health` and `PUT /api/published/<name>`, then the
page). `types/` names what a host gives it: a **Storage**, an **auth**, and the page.

| Folder        | What it holds                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `routes/`     | What each route answers: `published.ts`, reading and publishing                                                                |
| `types/`      | `Storage`, `Auth`, `Settings` and `Host`: what a host gives the handler                                                        |
| `cloudflare/` | The `./cloudflare` entry, everything Cloudflare: `cloudflarePages`, `cloudflareAccess` (`access.ts`) and `r2Storage` (`r2.ts`) |

Another host is a folder beside `cloudflare/`, its own entry, giving the handler its Storage, auth and page; a Storage
that works on any host (`s3Storage`, #56) goes in a `storage/` folder of its own.
