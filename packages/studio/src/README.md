# studio/src

`index.ts` is the entry; `createStudioApp.ts` makes the app: the host, the router (each change of page a view transition), and the frame, the host provided to every page. Each folder is one part, with its own README.

| Folder        | What it holds                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `host/`       | `createHost`, the studio's context for every page and module part, and what it's made from                                |
| `router/`     | The studio's pages as routes, and a library's tabs and menu from each module's pages                                      |
| `frame/`      | What every page is drawn in: the loader, the header, a library with no app                                                |
| `feed/`       | The phone in the header and the panel it opens, the app's page on a library as a reader gets it                           |
| `pages/`      | The studio's own pages: home, a library's overview, theme and samples, settings, and the editor                           |
| `components/` | The parts the studio's own pages are made of: a library's card, New library                                               |
| `config/`     | `readStudioConfig`, the studio's `/studio.json`: its API's address and the provider it signs in with                      |
| `signIn/`     | `signIn`, a person signed in with the studio's OIDC provider before it reads anything, and the session every page reaches |
| `types/`      | The options `createHost` and `createStudioApp` take, and `vite-env.d.ts`, which lets TypeScript read `.vue` imports       |
