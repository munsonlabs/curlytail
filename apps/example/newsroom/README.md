# example-newsroom

The example's newsroom: the app's own pages for its editors, signed in with its own provider, holding the whole studio
under `/studio/` and the editor alone in a panel on its desk. It's how an app embeds the studio, to read and test against.

| File                 | What it is                                                                         |
| -------------------- | ---------------------------------------------------------------------------------- |
| `index.html`, `src/` | The newsroom (`src/README.md`): its pages, its sign-in, the studio and the editor  |
| `vite.config.ts`     | Its dev server and build, every package read from source                           |
| `devServer.ts`       | On this machine: a stand-in OIDC provider at `/oidc`, and `/studio.json` naming it |
| `test/`              | Its browser test: signed in, the studio and the desk each saving through the API   |

It imports only `@curlytail/studio`'s entries and its peers, as an app outside the repo would, and its own kit.

- **Its config** is `/studio.json`, read with `readStudioConfig` as the studio's own page reads it: the API, and the
  provider the newsroom signs in with.
- **Signing in** is the newsroom's (`oidc-client-ts`), and the studio sends its token (`headers`). A 401 signs it in
  again (`unauthorized`).
- **The studio** is `createStudioApp({ embedded: true, base: '/studio/' })`, with the modules it picks. It has no mark
  or theme button of its own, and is light or dark as the device is, as the newsroom is.
- **The desk** has `<CurlytailStudio>` from `@curlytail/studio/editor`, in Simple mode with visual editing, on the
  library's pull quote. Nothing is saved until its Save.

**`devServer.ts`** serves `standInIssuer` (`@munsonlabs/tokengate/standin`) at `/oidc`, whose sign-in page takes any
email. Its `/studio.json` names `STUDIO_API` (else the API on 5198) and `STUDIO_OIDC_ISSUER` (else that stand-in), so
`npm run dev:oidc`'s provider takes its place. It isn't deployed: a deployed one needs a provider, as the studio does.

## Running it

```bash
npm run dev:example  # from the repo's root: the newsroom on 5330 beside the studio, its API and the feed, signed in through the stand-in
npm run test:loop    # the newsroom's, the feed's and the API's dev servers on free ports, and Chromium through every page
```

Open `http://localhost:5330`, sign in with any email, then make the **Example** library in the studio
(`/studio/`, its app `http://localhost:5320/curlytail`). The desk then edits its pull quote.

In the docs: [Embedding](https://curlytail-docs.pages.dev/studio-package/features/embedding).
