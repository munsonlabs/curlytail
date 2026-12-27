# studio/src

The studio's page. `main.ts` makes it with `createStudioApp` (`@curlytail/studio`), its modules and the app built into
it for a library naming none, and mounts it. It imports `@curlytail/studio`'s entries alone, and pegboard's, a peer.

| File or folder | What it is                                                                |
| -------------- | ------------------------------------------------------------------------- |
| `main.ts`      | The page: its icons, its config, sign-in, then the studio calling its API |
| `modules.ts`   | `modules`, the studio's modules, the pages' and the API's one list        |
| `types/`       | Vite's client types                                                       |

**`main.ts`** works in this order:

1. Lucide icons the studio doesn't build in are fetched from `lucide-static`.
2. Its config is read from `/studio.json` (`readStudioConfig`). A problem with it is said on the page.
3. A person signs in when it names a provider (`signIn`). A provider that can't be reached is said on the page, with
   what to check.
4. The studio calls the API it names. When `VITE_APP_ADDRESS` is set, the app built in is the one there (`builtInApp`,
   `@curlytail/studio/modules/builds`). On this machine, builds follows each new install (`followInstalls`).
5. On this machine, the AI connects to the Curlytail AI the dev server names at `/local-ai.json`, if any (`aiStudio`'s
   `localAi`). A build never asks for it.

**`modules.ts`** imports each from `@curlytail/studio/modules/<name>`, which is its studio part on the page and its
server part in the API. It lists:

- the AI: its prompt and Settings → AI;
- builds: each library's app, following new installs in development;
- extensions: each library's own blocks;
- the inspector: visual editing;
- layouts;
- releases;
- webviews: each library's own copy of its app's whole pages.

The API (`apps/api`) imports the same list. The inspector, layouts and webviews have no server part, so there each is
its name alone.
