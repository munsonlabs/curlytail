# studio/src/types

The studio's own shapes. The host's are the editor's (`@curlytail/editor/host`), as a module reaches them from there.

- `HostOptions` is what `createHost` takes. `unauthorized`, given, is told of a 401 in place of the session.
- `StudioAppOptions` is what `createStudioApp` takes: the same, with a `base` and a router's `history` in place of a
  router, and how the app holds it (below).
- `StudioRouter` is the little of a router `createHost` asks for: the open route's library, and `push`.
- `LibraryCover` is what a library's card on the home page draws: its first widget a sample takes, on that sample, in
  its look.
- `vite-env.d.ts` lets TypeScript read `.vue` imports.

**How the app holds the studio.**

| Option     | What it is                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| `embedded` | Kept to the element it's mounted in, with a slimmer bar: no mark, no theme button, no own Settings       |
| `mark`     | Embedded, the only mark over home's title, and `paw` over a library's: none when not given               |
| `scheme`   | `'light'`, `'dark'` or `'auto'` (the device's), or a ref or getter of one; embedded, `auto` unless given |
| `library`  | The one library it opens on, with no home and no switching to another                                    |
| `pages`    | The only pages it shows, by route name (`dashboard`, `theme`, `edit`, a module page's `name`)            |
