# admin/src

The admin's page. `main.ts` reads `/studio.json` (`readStudioConfig`), restores who's signed in, then mounts
`App.vue` with its router. It imports `@curlytail/studio`'s entries alone, and pegboard's, a peer.

| File or folder | What it is                                                                                |
| -------------- | ----------------------------------------------------------------------------------------- |
| `main.ts`      | The page: its icons, its config, who's signed in, then its pages                          |
| `App.vue`      | Its header, with who's signed in and any problem signing in, over the page open           |
| `router.ts`    | `adminRouter`: home, the Editor page and the studio, any but home signed in first         |
| `signIn.ts`    | `adminSignIn`: the admin's own sign-in, its token for the API                             |
| `admin.ts`     | `useAdmin()`: the API and the sign-in every page reads                                    |
| `modules.ts`   | The studio's modules it picks                                                             |
| `main.css`     | The page's own background, light or dark as the device is                                 |
| `pages/`       | Its pages (`pages/README.md`)                                                             |
| `editor/`      | The Editor page's panel: the editor alone, saving a library's drafts (`editor/README.md`) |
| `types/`       | Vite's client types                                                                       |

**`signIn.ts`** signs in by the code flow with PKCE, sent back to `/signed-in` with a code. The token is asked for
the API (`audience`, sent as `resource`) and renewed before it runs out. It's kept in `sessionStorage` for the tab.
A provider's refusal, or one it can't reach, is its `problem`, which `App.vue` says under its header.

**`router.ts`** sends a page that needs someone signed in to the provider first, and back to it after. Every
address under `/studio/` is one page, which the studio routes itself.
