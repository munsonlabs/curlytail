# example-admin

The example's admin: the app's own pages for its editors, signed in with its own provider, holding the whole studio
under `/studio/` and the editor alone on its Editor page. It's how an app embeds the studio, to read and test against.

| File                 | What it is                                                                         |
| -------------------- | ---------------------------------------------------------------------------------- |
| `index.html`, `src/` | The admin (`src/README.md`): its pages, its sign-in, the studio and the editor     |
| `vite.config.ts`     | Its dev server and build, every package read from source                           |
| `devStudioJson.ts`   | On this machine: `/studio.json`, naming the API and the provider it signs in with  |
| `test/`              | Its browser test: signed in, the studio and the editor each saving through the API |

It imports only `@curlytail/studio`'s entries and its peers, as an app outside the repo would, and its own kit.

- **Its config** is `/studio.json`, read with `readStudioConfig` as the studio's own page reads it: the API, and the
  provider the admin signs in with.
- **Signing in** is the admin's (`oidc-client-ts`), and the studio sends its token (`headers`). A 401 signs it in
  again (`unauthorized`).
- **The studio** is `createStudioApp({ embedded: true, base: '/studio/' })`, with the modules it picks. It has no mark
  or theme button of its own, and is light or dark as the device is, as the admin is.
- **The Editor page** has `<CurlytailEditor>` from `@curlytail/studio/editor`, in Simple mode with visual editing, on
  the library's pull quote. Nothing is saved until its Save.

**`devStudioJson.ts`** names `STUDIO_API` (else the API on 5198) and `STUDIO_OIDC_ISSUER` (else the example's sign-in
on 5340, `../sign-in/`), so `npm run dev:oidc`'s provider can take its place. A deployed admin serves its own.

## Running it

```bash
npm run dev:example  # from the repo's root: the admin on 5330 beside the studio, its API, the app and the sign-in
npm run test:loop    # the sign-in's, the admin's, the app's and the API's dev servers on free ports, and Chromium through every page
```

Open `http://localhost:5330`, sign in with any email, then make the **Example** library in the studio
(`/studio/`, its app `http://localhost:5320/curlytail`). The Editor page then edits its pull quote.

In the docs: [Embedding](https://curlytail-docs.pages.dev/studio-package/features/embedding).
