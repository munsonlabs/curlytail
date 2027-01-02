# example-sign-in

The example's sign-in on this machine: a stand-in OIDC provider, `standInIssuer` from `@curlytail/sdk/oidc/standin`,
whose sign-in page takes any email. The studio, its API and the admin each sign in through it, as they would through
a real provider deployed.

| File or folder   | What it is                                                    |
| ---------------- | ------------------------------------------------------------- |
| `src/`           | The provider, as a plugin of its dev server (`src/README.md`) |
| `vite.config.ts` | Its dev server, with that plugin                              |

- `npm run dev:example` starts it on 5340, and names it to the others as their provider (`OIDC_ISSUER`,
  `STUDIO_OIDC_ISSUER`). The admin's test starts it on a free port.
- It's never deployed: a deployed studio signs in through a real provider. `npm run dev:oidc` runs one in Docker on
  8089 instead, for a provider nearer a real one (`apps/studio/oidc/`).
- Its keys are made as it starts, so a restart signs everyone out.
