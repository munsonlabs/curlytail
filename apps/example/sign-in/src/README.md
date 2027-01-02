# sign-in/src

| File                 | What it is                                                                            |
| -------------------- | ------------------------------------------------------------------------------------- |
| `standInProvider.ts` | `standInProvider()`, the dev server's plugin: `standInIssuer` answering every request |

- The provider's issuer is the dev server's own address, so its tokens name the port it's started on.
- Its sign-in page takes any email, and signs it in with no password.
