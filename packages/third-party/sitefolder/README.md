<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Sitefolder">

# @munsonlabs/sitefolder

</div>

A built site's folder answered as `fetch` answers, in Node: its files with their types and caching, a folder's address
its `index.html`, and a page address it hasn't its top `index.html`, for a single-page app's router. It knows nothing
of what the site is, and needs nothing but Node.

```ts
import { createServer } from 'node:http'
import { siteFolder } from '@munsonlabs/sitefolder'

const page = siteFolder('dist', { immutable: /^\/assets\// })
const answer = await page(new Request('https://example.com/settings', { headers: { accept: 'text/html' } })) // dist/index.html
```

| Export                              | Does                                                                                                                                                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `siteFolder(folder, { immutable })` | `(request) => Promise<Response>`: `GET` and `HEAD` only (405 else). Each file with its type, a weak `ETag` (a 304 when it's unchanged) and `no-cache`, or cached for good when its path matches `immutable` (a bundler's hashed `assets/`). |
| `SiteFolderOptions`                 | `{ immutable?: RegExp }`                                                                                                                                                                                                                    |

A request a browser makes to open a page (it accepts HTML, and its last name has no ending) for an address with no
file is answered with the top `index.html`, so the app's router draws it; anything else that isn't there is a 404, so a
missing script is never answered with a page. Nothing outside the folder is ever answered, nor a hidden name (`.env`):
a path that can't be decoded, holds a NUL, or names `..` or a backslash is a 404. `src/` is `siteFolder.ts`, the
answers, and `types.ts`, a file's type by its ending.
