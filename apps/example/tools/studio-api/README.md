# apps/example/tools/studio-api

A studio's API on one ordinary server, its data in an S3 bucket, deployed from Bitbucket Pipelines with a preview for
each branch. It's a template: nothing deploys it here, and CI only checks it compiles against the real server.

Copy its files to your repository's root and change `example.com` to your addresses. The studio's page is static files
on any host, its `studio.json` naming the API. The steps are
[Deploying from a pipeline](https://curlytail-docs.pages.dev/guide/guides/deploying-from-a-pipeline).

| File                        | What it is                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `api/server.ts`             | The API: `serveApi`, its data in the bucket by `s3Storage`, a branch's in a folder |
| `api/Dockerfile`            | The API as an image, run by Node as it is                                          |
| `modules.ts`                | The modules: the same list as the studio's page                                    |
| `api.env.example`           | Every setting the API reads, to copy to `api.env` and run it on your machine       |
| `Caddyfile`                 | The server: each branch's API reached at its own address, by its container's name  |
| `bitbucket-pipelines.yml`   | Every push's API deployed as its branch, and pruning a branch's preview            |
| `scripts/addresses.sh`      | Where a branch's API answers, the page it lets in, its data folder and container   |
| `scripts/run-api.sh`        | The branch's API run on the server as a container, its settings over ssh           |
| `scripts/check-api.sh`      | The API checked from outside: up, and asking for a sign-in                         |
| `scripts/delete-preview.sh` | A branch's container and data deleted, and never what's live                       |

## How it fits

- **The server** runs Docker and Caddy. Each API is a container on the `studio` network, named `studio-api` for
  what's live and `studio-api-<branch>` for a preview. Caddy reaches each by its name.
- **The data** is one bucket. What's live is at its top; a preview's is under `studios/<branch>/` (`inFolder` with
  `STUDIO_FOLDER`), so a preview never reads or writes what's live.
- **The page** lets the API know where it is: `STUDIO_ORIGINS`, for CORS. A branch's page names its own API.

| Branch           | Its API                                  | The page it lets in                         |
| ---------------- | ---------------------------------------- | ------------------------------------------- |
| `main`           | `https://api.example.com`                | `https://studio.example.com`                |
| `feat/dark-mode` | `https://feat-dark-mode.api.example.com` | `https://feat-dark-mode.studio.example.com` |

## Setting it up once

1. **The provider.** Register the API, its audience `https://api.example.com`.
2. **The server.** Install Docker, start Caddy with the `Caddyfile` as its first lines say, and let the pipeline's SSH
   key in. Point `api.example.com` and `*.api.example.com` at it.
3. **The bucket.** Make it, and a key that can read and write it alone.
4. **Bitbucket.** Set the variables `bitbucket-pipelines.yml` names: the secrets as secured variables.

## Trying it on your machine

```bash
cp api.env.example api.env           # then fill in the bucket's keys
node --env-file=api.env api/server.ts
```

## Changing it

- Only `run-api.sh` and `delete-preview.sh` know the server. A container platform in its place changes those two.
- A secret goes to the server over ssh's input, written to a file only it can read and deleted once Docker has it,
  never on a command line a process list would show.
- Leave Caddy's wildcard block out, and the pipeline's `default` as `main` alone, to run what's live without previews.
