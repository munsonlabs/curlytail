# studio/src/types

The studio's own shapes. The host's are the editor's (`@curlytail/editor/host`), as a module reaches them from there.

- `HostOptions` is what `createHost` takes. `unauthorized`, given, is told of a 401 in place of the session.
- `StudioAppOptions` is what `createStudioApp` takes: the same, with a `base` and a router's `history` in place of a
  router, and how the app holds it
  ([Embedding](https://curlytail-docs.pages.dev/studio-package/features/embedding#its-options)).
- `StudioRouter` is the little of a router `createHost` asks for: the open route's library, and `push`.
- `SignInOptions` is the OIDC provider the studio signs in with. `StudioConfig` is what `/studio.json` holds: its `api`,
  and those options.
- `Session` is who's signed in and the headers sent for them. `SignedIn` is what `signIn` answers: a session, or why
  there's none.
- `AppTemplate` is what a library started from an app's template is given. `TemplateClient` is the little of the
  server's client that starting one saves through.
- `LibraryCover` is what a library's card on the home page draws: its first widget a sample takes, on that sample, in
  its look.
- `vite-env.d.ts` lets TypeScript read `.vue` imports.
