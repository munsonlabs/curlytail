# studio/src/types

The studio's own shapes. The host's are the editor's (`@curlytail/editor/host`), as a module reaches them from there.

- `HostOptions` is what `createHost` takes. `unauthorized`, given, is told of a 401 in place of the session.
- `StudioAppOptions` is what `createStudioApp` takes: the same, with a `base` and a router's `history` in place of a
  router, and how the app holds it
  ([Embedding](https://curlytail-docs.pages.dev/studio-package/features/embedding#its-options)).
- `StudioRouter` is the little of a router `createHost` asks for: the open route's library, and `push`.
- `LibraryCover` is what a library's card on the home page draws: its first widget a sample takes, on that sample, in
  its look.
- `vite-env.d.ts` lets TypeScript read `.vue` imports.
