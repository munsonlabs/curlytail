# apps/example

The example app and Curlytail's deployed demo: a made-up news app with everything Curlytail does with an app somewhere
in it. Running it: [Run a studio](https://curlytail-docs.pages.dev/guide/getting-started/running-a-studio).

| Folder or file | What it is                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| `packages/`    | `example-bridge`, the app's bridge to its native side, and `example-kit`, its Curlytail kit           |
| `app/`         | `example-app`, the deployed demo: one timeline of the bridge's stories, with the app's install beside |
| `story-page/`  | `example-story-page`, a webview: one story read whole, built into the install by `app/`               |
| `clips/`       | `example-clips`, a webview: short videos swiped through, built into the install by `app/`             |
| `admin/`       | `example-admin`, the app's pages for its editors, holding the whole studio and the editor alone       |
| `sign-in/`     | `example-sign-in`, a stand-in OIDC provider on this machine, whose page takes any email               |
| `extensions/`  | Four kit extensions, two drawn from their props and two working with the app they're drawn in         |
| `test/`        | The pipeline's tests, against studios and sites on this machine                                       |
| `bench/`       | How fast its widgets arrive and how much they move, on a slow phone                                   |
| `scripts/`     | Its pipeline: build, pack, check against each environment's studio, deploy, and the check to switch   |
| `dev.ts`       | `npm run dev:example`: every dev server, signed in through the example's sign-in, and the AI          |

## Running it

```bash
npm run dev:example       # from the repo's root: the studio on 5197, its API on 5198, the app on 5320, the admin on 5330, the sign-in on 5340, the AI on 4317
npm run pipeline:example  # from the repo's root: the pipeline's steps, uploading nothing (scripts/)
npm run bench:example     # from the repo's root: the built app on a slow phone, the median of 5 readers (bench/)
npx vp test               # here: the pipeline against studios and sites on this machine (test/)
```

To see the whole example in the studio:

1. Make a **New library** called **Example**, its app `http://localhost:5320/curlytail`. It starts with the app's
   widgets, layouts and look. The app draws `example` when the bridge names no publication.
2. Under **Webviews**, **Start** the story page and the clips. Then **Publish** and **Make it live**, and reload the app.

## Changing it

- It names no real product, publisher or person, and `buildtools/checks/agnostic.ts` covers its folder and packages.
- It imports only what an app outside the repo can: `@curlytail/studio`'s entries and its peers
  (`buildtools/checks/modules.ts`). A config reads an entry from source with shipkit's `importFromSource`.
- The bridge is the app's and knows nothing of Curlytail. The kit fits the app, never the other way round.
- The widgets' context is the bridge as it is: a tap opens or saves through it, the guard asks it whether the reader
  subscribes, and every view and tap goes through it to the app's analytics.
- One build goes to every environment. Only the install's `app.json` differs, naming that environment's studio.
- `dev.ts` keeps a setting already set, as `npm run dev:oidc` sets them. The API then lets in only that provider's tokens.
- `dev.ts` runs `curlytail-ai serve` on 127.0.0.1:4317, on your own login, with a token made each run. The studio's dev
  server names both to its page (`/local-ai.json`), which connects to it as Settings → AI would.
- A whole library is built at the AI's own `/api/build`, with its token. The API's `/api/ai/build` hands a build only to
  a public address.
- Each folder's README says how its part works.
