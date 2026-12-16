# server/src/cloudflare

The `./cloudflare` entry: the server on Cloudflare, and nothing of Cloudflare anywhere else in the package.

| File        | What it is                                                                                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`  | `cloudflarePages()`, the server as a Pages Function over R2 behind Access, the handler's answer or else the page; `previewFolder`, a preview's own folder |
| `access.ts` | `cloudflareAccess`, an auth: a request's Access token, signed by the team's keys, for this studio, and in date; each setting a value or read from `env`   |
| `r2.ts`     | `r2Storage`, the Storage on an R2 bucket bound to the Function, a key an object's; a preview's kept to `studios/<folder>/` by `inFolder`                  |
