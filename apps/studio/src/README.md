# studio/src

The studio's page: `main.ts` makes it with `createStudioApp` (`@curlytail/studio`), its modules and the app built into
it, and mounts it.

| File or folder | What it is                                                                                                                                                                                |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main.ts`      | The page: Lucide icons the studio doesn't build in fetched from `lucide-static`, then the studio, its app the one at `VITE_APP_ADDRESS`                                                   |
| `modules.ts`   | `studioModules`, the modules the pages have (the inspector, visual editing, and layouts); the server's are `functions/[[path]].ts`'s, and the two lists name the same ones that have both |
| `install/`     | An app installed at an address, loaded as the studio's built-in app                                                                                                                       |
| `types/`       | The app as it's loaded, and Vite's client types                                                                                                                                           |
