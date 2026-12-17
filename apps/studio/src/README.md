# studio/src

The studio's page: `main.ts` makes it with `createStudioApp` (`@curlytail/studio`), its modules and the app built into
it for a library naming none, and mounts it.

| File or folder | What it is                                                                                                                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main.ts`      | The page: Lucide icons the studio doesn't build in fetched from `lucide-static`, then the studio, the app built in the one at `VITE_APP_ADDRESS` (`builtInApp`, `@curlytail/builds/studio`), when it's set                                                                                                    |
| `modules.ts`   | `studioModules`, the modules the pages have (builds, each library's app, following new installs in development; extensions, each library's own blocks; the inspector, visual editing; layouts; and releases); the server's are `functions/[[path]].ts`'s, and the two lists name the same ones that have both |
| `types/`       | Vite's client types                                                                                                                                                                                                                                                                                           |
