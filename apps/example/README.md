# apps/example

The example app and Curlytail's deployed demo: a made-up news app with everything Curlytail does with an app somewhere
in it. Running it: [Run a studio](https://curlytail-docs.pages.dev/guide/getting-started/running-a-studio).

| Folder or file | What it is                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `app/`         | `example-app`, the deployed demo: one timeline of the bridge's stories, with the app's install beside    |
| `webviews/`    | The pages the app opens whole, each built into its install: `article/` (one story) and `clips/` (videos) |
| `admin/`       | `example-admin`, the app's pages for its editors, holding the whole studio and the editor alone          |
| `sign-in/`     | `example-sign-in`, a stand-in OIDC provider on this machine, whose page takes any email                  |
| `packages/`    | What those are built from: `kit/` (its Curlytail kit), `bridge/` (to its native side) and `extensions/`  |
| `tools/`       | What runs and checks them: `dev.ts`, the deploy `pipeline/` with its tests, and `bench/`                 |

## Running it

```bash
npm run dev:example       # from the repo's root: the studio on 5197, its API on 5198, the app on 5320, the admin on 5330, the sign-in on 5340, the AI on 4317
npm run pipeline:example  # from the repo's root: the pipeline's steps, uploading nothing (tools/pipeline/)
npm run bench:example     # from the repo's root: the built app on a slow phone, the median of 5 readers (tools/bench/)
npx vp test               # here: the pipeline against studios and sites on this machine (tools/pipeline/test/)
```

To see the whole example in the studio:

1. Make a **New library** called **Example**, its app `http://localhost:5320/curlytail`. It starts with the app's
   widgets, layouts and look. The app draws `example` when the bridge names no publication.
2. Under **Webviews**, **Start** the article page and the clips. Then **Publish** and **Make it live**, and reload the app.

## Changing it

- It names no real product, publisher or person, and `buildtools/checks/agnostic.ts` covers its folder and packages.
- It imports only what an app outside the repo can: `@curlytail/studio`'s entries and its peers
  (`buildtools/checks/modules.ts`). A config reads an entry from source with shipkit's `importFromSource`.
- The bridge is the app's and knows nothing of Curlytail. The kit fits the app, never the other way round.
- The widgets' context is the bridge as it is: a tap opens or saves through it, the guard asks it whether the reader
  subscribes, and every view and tap goes through it to the app's analytics.
- One build goes to every environment. Only the install's `app.json` differs, naming that environment's studio.
- `tools/dev.ts` keeps a setting already set, as `npm run dev:oidc` sets them. The API then lets in only that provider's tokens.
- `tools/dev.ts` runs `curlytail-ai serve` on 127.0.0.1:4317, on your own login, with a token made each run. The studio's dev
  server names both to its page (`/local-ai.json`), which connects to it as Settings → AI would.
- A whole library is built at the AI's own `/api/build`, with its token. The API's `/api/ai/build` hands a build only to
  a public address.
- Each folder's README says how its part works.
